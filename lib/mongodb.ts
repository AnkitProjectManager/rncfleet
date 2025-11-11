import mongoose from "mongoose"

type MongooseInstance = typeof import("mongoose")

declare global {
  var mongooseConnection: {
    conn: MongooseInstance | null
    promise: Promise<MongooseInstance> | null
  } | undefined
}

if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"')
}

const uri = process.env.MONGODB_URI

const options: mongoose.ConnectOptions = {
  bufferCommands: false,
}

const cached = globalThis.mongooseConnection ?? (globalThis.mongooseConnection = { conn: null, promise: null })

async function dbConnect(): Promise<MongooseInstance> {
  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, options)
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}

export default dbConnect
