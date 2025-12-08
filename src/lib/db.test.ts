/**
 * @jest-environment node
 */

// Mock pg Pool before importing db
jest.mock('pg', () => {
  const mockPool = {
    connect: jest.fn(),
    query: jest.fn(),
    end: jest.fn(),
  }
  return {
    Pool: jest.fn(() => mockPool),
  }
})

// Mock @prisma/adapter-pg
jest.mock('@prisma/adapter-pg', () => {
  return {
    PrismaPg: jest.fn(() => ({})),
  }
})

// Mock @prisma/client
const mockPrismaClient = {
  $connect: jest.fn(),
  $disconnect: jest.fn(),
  user: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
}

jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn(() => mockPrismaClient),
  }
})

describe('Prisma Client Singleton', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    jest.resetModules()
    process.env = { ...originalEnv }
    // Set DATABASE_URL for tests
    process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/testdb'
    // Clear any cached prisma instance
    const globalForPrisma = globalThis as unknown as { prisma: unknown }
    delete globalForPrisma.prisma
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('should export a prisma client instance', () => {
    const { prisma } = require('./db')
    expect(prisma).toBeDefined()
  })

  it('should create PrismaClient with adapter', () => {
    const { PrismaClient } = require('@prisma/client')
    const { PrismaPg } = require('@prisma/adapter-pg')
    const { Pool } = require('pg')

    require('./db')

    expect(Pool).toHaveBeenCalledWith({
      connectionString: 'postgresql://test:test@localhost:5432/testdb',
    })
    expect(PrismaPg).toHaveBeenCalled()
    expect(PrismaClient).toHaveBeenCalledWith({ adapter: expect.anything() })
  })

  it('should throw error when DATABASE_URL is not set', () => {
    delete process.env.DATABASE_URL

    expect(() => {
      require('./db')
    }).toThrow('DATABASE_URL environment variable is not set')
  })

  it('should reuse the same instance in development mode (singleton pattern)', () => {
    process.env.NODE_ENV = 'development'

    const { prisma: firstInstance } = require('./db')

    // Reset modules to simulate re-import
    jest.resetModules()

    // Re-mock dependencies after reset
    jest.mock('pg', () => {
      const mockPool = {
        connect: jest.fn(),
        query: jest.fn(),
        end: jest.fn(),
      }
      return {
        Pool: jest.fn(() => mockPool),
      }
    })

    jest.mock('@prisma/adapter-pg', () => {
      return {
        PrismaPg: jest.fn(() => ({})),
      }
    })

    jest.mock('@prisma/client', () => {
      return {
        PrismaClient: jest.fn(() => mockPrismaClient),
      }
    })

    const { prisma: secondInstance } = require('./db')

    // In development, the singleton should be stored in globalThis
    // and reused on subsequent imports
    expect(firstInstance).toBe(secondInstance)
  })

  it('should store prisma instance in globalThis in non-production', () => {
    process.env.NODE_ENV = 'development'

    require('./db')

    const globalForPrisma = globalThis as unknown as { prisma: unknown }
    expect(globalForPrisma.prisma).toBeDefined()
  })
})
