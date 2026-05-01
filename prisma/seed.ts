import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma";
import { PrismaLibSql } from "@prisma/adapter-libsql";

async function main() {
    console.log("Start seeding...");

    const adapter = new PrismaLibSql({
        url: process.env.DATABASE_URL!,
    })

    const prisma = new PrismaClient({ adapter })

    // Create Admin
    const adminUser = await prisma.user.upsert({
        where: { email: "saikatislam709@gmail.com" },
        update: {
            role: "admin",
            password: "password123", // Assuming a default password for admin as well
            name: "Admin User",
        },
        create: {
            email: "saikatislam709@gmail.com",
            password: "password123",
            role: "admin",
            name: "Admin User",
        },
    });
    console.log(`Created/Updated admin with email: ${adminUser.email}`);

    // Create User
    const standardUser = await prisma.user.upsert({
        where: { email: "user@email.com" },
        update: {
            role: "user",
            password: "password123",
            name: "Standard User",
        },
        create: {
            email: "user@email.com",
            password: "password123",
            role: "user",
            name: "Standard User",
        },
    });
    console.log(`Created/Updated user with email: ${standardUser.email}`);

    // Create Instance for the user
    const instance = await prisma.instance.upsert({
        where: { name: "BDAIO" },
        update: {
            userId: standardUser.id,
        },
        create: {
            name: "BDAIO",
            userId: standardUser.id,
        },
    });
    console.log(`Created/Updated instance: ${instance.name}`);

    // Create Participants for the instance
    const participants = [
        {
            username: "participant1",
            password: "password123",
        },
        {
            username: "participant2",
            password: "password123",
        },
        {
            username: "participant3",
            password: "password123",
        },
        {
            username: "participant4",
            password: "password123",
        },
        {
            username: "participant5",
            password: "password123",
        },
    ];

    for (const p of participants) {
        const participant = await prisma.participant.upsert({
            where: { username: p.username },
            update: {
                password: p.password,
                instanceId: instance.id,
            },
            create: {
                name: `Participant ${p.username.replace('participant', '')}`,
                username: p.username,
                password: p.password,
                instanceId: instance.id,
            },
        });
        console.log(`Created/Updated participant with username: ${participant.username}`);
    }

    // Add a local LLM server for the instance
    const localServer = await prisma.lLMServer.upsert({
        where: { address: "http://localhost:11434" },
        update: { model: "deepseek-r1:1.5b" },
        create: {
            address: "http://localhost:11434",
            model: "deepseek-r1:1.5b",
        },
    });
    console.log(`Created/Updated local LLM server: ${localServer.address}`);

    await prisma.$disconnect();
    console.log("Seeding finished.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });

