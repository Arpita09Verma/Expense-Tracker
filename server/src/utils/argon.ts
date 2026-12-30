import argon2 from 'argon2';

// OWASP-recommended Argon2id parameters (19 MiB memory, 2 iterations, 1 thread)
const ARGON_OPTIONS: argon2.Options & { raw?: false } = {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
};

export async function hashPassword(plainPassword: string): Promise<string> {
    return argon2.hash(plainPassword, ARGON_OPTIONS);
}

export async function verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
    return argon2.verify(hash, plainPassword);
}