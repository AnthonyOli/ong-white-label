import 'reflect-metadata';
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { faker } from '@faker-js/faker';
import { PasswordService } from '../src/auth/password.service.js';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  AdoptionStatus,
  AnimalStatus,
  CampaignStatus,
  Personality,
  PhotoOwnerType,
  PhotoSubtype,
  Role,
  Specie,
} from '../src/generated/prisma/enums.js';

const DEMO_PASSWORD = 'senha12345';
const TENANT_COUNT = 2;

type Counts = {
  tenants: number;
  users: number;
  animals: number;
  photos: number;
  fosterHomes: number;
  adoptionRequests: number;
  sponsors: number;
  campaigns: number;
  donations: number;
};

const usedSlugs = new Set<string>();

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function uniqueSlug(base: string): string {
  let slug = base;
  let suffix = 2;
  while (usedSlugs.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  usedSlugs.add(slug);
  return slug;
}

function brPhone(): string {
  const ddd = faker.string.numeric({ length: 2, allowLeadingZeros: true });
  const prefix = faker.string.numeric({ length: 4, allowLeadingZeros: true });
  const suffix = faker.string.numeric({ length: 4, allowLeadingZeros: true });
  return `(${ddd}) 9${prefix}-${suffix}`;
}

// CPF válido: 9 dígitos do Faker + os dois dígitos verificadores.
function validCpf(): string {
  const base = faker.string
    .numeric({ length: 9, allowLeadingZeros: true })
    .split('')
    .map(Number);
  const digit = (digits: number[]): number => {
    const sum = digits.reduce(
      (total, n, i) => total + n * (digits.length + 1 - i),
      0,
    );
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const first = digit(base);
  const second = digit([...base, first]);
  return [...base, first, second].join('');
}

function photoUrls(): string[] {
  const count = faker.number.int({ min: 1, max: 3 });
  return Array.from({ length: count }, () => faker.image.url());
}

async function seedTenant(
  prisma: PrismaClient,
  passwordHash: string,
  counts: Counts,
): Promise<{ slug: string; adminEmail: string }> {
  const name = faker.company.name();
  const slug = uniqueSlug(slugify(name));
  const email = faker.internet.email();
  // Reexecutar o seed troca só as ONGs que ele mesmo cria (cascade limpa o grafo).
  await prisma.tenant.deleteMany({ where: { slug } });
  const tenant = await prisma.tenant.create({
    data: {
      slug,
      name,
      description: faker.lorem.paragraphs(2),
      whatsapp: brPhone(),
      email,
      pixKey: email,
    },
  });
  counts.tenants += 1;

  const adminEmail = `admin@${slug}.org`;
  const users = await Promise.all([
    prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: adminEmail,
        password: passwordHash,
        cpf: validCpf(),
        name: faker.person.fullName(),
        role: Role.ADMIN,
      },
    }),
    prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: faker.internet.email(),
        password: passwordHash,
        cpf: validCpf(),
        name: faker.person.fullName(),
        role: Role.MEMBER,
      },
    }),
    prisma.user.create({
      data: {
        tenantId: tenant.id,
        email: faker.internet.email(),
        password: passwordHash,
        cpf: validCpf(),
        name: faker.person.fullName(),
        role: Role.MEMBER,
      },
    }),
  ]);
  counts.users += users.length;

  const fosterHomes = await Promise.all(
    [0, 1].map((index) =>
      prisma.fosterHome.create({
        data: {
          tenantId: tenant.id,
          name: `Lar ${faker.person.firstName()}`,
          coordinates: `${faker.location.latitude()},${faker.location.longitude()}`,
          street: faker.location.street(),
          number: faker.string.numeric({ length: 3, allowLeadingZeros: true }),
          state: faker.location.state(),
          country: faker.location.country(),
          responsibleId: index === 0 ? users[0].id : null,
        },
      }),
    ),
  );
  counts.fosterHomes += fosterHomes.length;

  const statuses = [
    AnimalStatus.AVAILABLE,
    AnimalStatus.AVAILABLE,
    AnimalStatus.AVAILABLE,
    AnimalStatus.IN_FOSTER,
    AnimalStatus.IN_FOSTER,
    AnimalStatus.ADOPTED,
  ];
  const animals = await Promise.all(
    statuses.map((status) =>
      prisma.animals.create({
        data: {
          tenantId: tenant.id,
          name: faker.person.firstName(),
          description: faker.lorem.paragraph(),
          specie: faker.helpers.arrayElement(Object.values(Specie)),
          personality: faker.helpers.arrayElements(
            Object.values(Personality),
            { min: 1, max: 3 },
          ),
          birthDate: faker.date.past({ years: 6 }),
          fosterHomeId:
            status === AnimalStatus.IN_FOSTER ? fosterHomes[0].id : null,
          status,
          vaccinated: status === AnimalStatus.ADOPTED || faker.datatype.boolean(),
          neutered: faker.datatype.boolean(),
          healthNotes: faker.lorem.sentence(),
        },
      }),
    ),
  );
  counts.animals += animals.length;

  const photos = await Promise.all(
    animals.flatMap((animal) =>
      photoUrls().map((url, index) =>
        prisma.photo.create({
          data: {
            tenantId: tenant.id,
            type: PhotoOwnerType.ANIMAL,
            subtype:
              index === 0 ? PhotoSubtype.PROFILE : PhotoSubtype.GALLERY,
            animalId: animal.id,
            key: `seed/${tenant.slug}/animals/${animal.id}/${index}.jpg`,
            url,
            contentType: 'image/jpeg',
          },
        }),
      ),
    ),
  );
  counts.photos += photos.length;

  const adoptionTargets: Array<{
    animalId: string;
    status: AdoptionStatus;
  }> = [
    ...animals
      .filter((animal) => animal.status === AnimalStatus.ADOPTED)
      .slice(0, 1)
      .map((animal) => ({
        animalId: animal.id,
        status: AdoptionStatus.APPROVED,
      })),
    ...animals
      .filter((animal) => animal.status === AnimalStatus.AVAILABLE)
      .slice(0, 2)
      .map((animal) => ({
        animalId: animal.id,
        status: AdoptionStatus.PENDING,
      })),
  ];
  const adoptionRequests = await Promise.all(
    adoptionTargets.map((target) =>
      prisma.adoptionRequest.create({
        data: {
          tenantId: tenant.id,
          animalId: target.animalId,
          requesterName: faker.person.fullName(),
          requesterPhone: brPhone().replace(/\D/g, ''),
          requesterEmail: faker.internet.email(),
          message: faker.lorem.sentence(),
          status: target.status,
        },
      }),
    ),
  );
  counts.adoptionRequests += adoptionRequests.length;

  const sponsors = await Promise.all(
    [0, 1, 2].map((index) =>
      prisma.sponsor.create({
        data: {
          tenantId: tenant.id,
          name: faker.person.fullName(),
          email: faker.internet.email(),
          phone: brPhone(),
          monthlyAmount: faker.finance.amount({
            min: 20,
            max: 500,
            dec: 2,
          }),
          animalId: index === 0 ? animals[0].id : null,
          showPublic: index < 2,
          active: true,
          notes: index === 1 ? faker.lorem.sentence() : null,
        },
      }),
    ),
  );
  counts.sponsors += sponsors.length;

  const campaigns = await Promise.all(
    [CampaignStatus.ACTIVE, CampaignStatus.FINISHED].map((status) =>
      prisma.campaign.create({
        data: {
          tenantId: tenant.id,
          title: faker.lorem.words({ min: 2, max: 4 }),
          description: faker.lorem.paragraph(),
          goal: faker.finance.amount({ min: 1000, max: 20000, dec: 2 }),
          pixKey: tenant.pixKey,
          status,
          startsAt: faker.date.past({ years: 1 }),
          endsAt:
            status === CampaignStatus.ACTIVE
              ? faker.date.soon({ days: 90 })
              : faker.date.past({ years: 1 }),
        },
      }),
    ),
  );
  counts.campaigns += campaigns.length;

  const activeCampaign =
    campaigns.find((campaign) => campaign.status === CampaignStatus.ACTIVE) ??
    campaigns[0];
  await prisma.campaignAnimal.createMany({
    data: animals.slice(0, 2).map((animal) => ({
      tenantId: tenant.id,
      campaignId: activeCampaign.id,
      animalId: animal.id,
    })),
    skipDuplicates: true,
  });

  const donations = await Promise.all(
    campaigns.flatMap((campaign) =>
      [0, 1, 2].map((index) =>
        prisma.donation.create({
          data: {
            tenantId: tenant.id,
            campaignId: campaign.id,
            sponsorId: index === 0 ? sponsors[0].id : null,
            donorName: index === 0 ? null : faker.person.fullName(),
            amount: faker.finance.amount({ min: 10, max: 1000, dec: 2 }),
            receivedAt: faker.date.past({ years: 1 }),
            notes: index === 2 ? faker.lorem.sentence() : null,
          },
        }),
      ),
    ),
  );
  counts.donations += donations.length;

  return { slug, adminEmail };
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL não definida');
  }
  faker.seed(20261210);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    const passwordHash = await new PasswordService().hash(DEMO_PASSWORD);
    const counts: Counts = {
      tenants: 0,
      users: 0,
      animals: 0,
      photos: 0,
      fosterHomes: 0,
      adoptionRequests: 0,
      sponsors: 0,
      campaigns: 0,
      donations: 0,
    };
    const seeded = [];
    for (let i = 0; i < TENANT_COUNT; i += 1) {
      seeded.push(await seedTenant(prisma, passwordHash, counts));
    }
    for (const [table, total] of Object.entries(counts)) {
      if (total === 0) {
        throw new Error(`Seed vazio: ${table}`);
      }
    }
    console.log('Seed concluído:', counts);
    for (const { slug, adminEmail } of seeded) {
      console.log(
        `ONG ${slug}: login ADMIN ${adminEmail} / senha ${DEMO_PASSWORD} ` +
          `(acesse por http://${slug}.localhost:3000)`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
