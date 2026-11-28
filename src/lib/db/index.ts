import path from "node:path";
import fs from "node:fs";

const DB_PATH = path.join(process.cwd(), "data", "book_agent.db");

// Ensure data folder exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export type DbStatement = {
  get: (...args: unknown[]) => unknown;
  all: (...args: unknown[]) => unknown[];
  run: (...args: unknown[]) => unknown;
};

export type DbSync = {
  exec: (sql: string) => void;
  prepare: (sql: string) => DbStatement;
};

// Safe runtime loader for node:sqlite without Turbopack bundle-time issues
let dbInstance: DbSync | null = null;

function loadSqlite(): DbSync | null {
  try {
    // Dynamic loader prevents Turbopack static bundler evaluation errors
    const dynamicRequire = new Function("modulePath", "return require(modulePath)");
    const sqlite = dynamicRequire("node:sqlite");
    if (sqlite && sqlite.DatabaseSync) {
      return new sqlite.DatabaseSync(DB_PATH) as DbSync;
    }
  } catch {
    // Node runtime will load at request time
  }
  return null;
}

// In-memory persistent JSON fallback in case build-time worker isolates native addons
const memoryStore = {
  registrations: [
    { id: "reg_1", email: "student.delhi@gmail.com", name: "Rohan Sharma", phone: "+91 98765 43210", grade: "Class 10 CBSE", source: "storefront", humor_subscribed: 1, created_at: new Date().toISOString() },
    { id: "reg_2", email: "topper.mumbai@gmail.com", name: "Aarav Patel", phone: "+91 91234 56789", grade: "Class 10 CBSE", source: "free_resources", humor_subscribed: 1, created_at: new Date().toISOString() },
    { id: "reg_3", email: "ananya.board26@gmail.com", name: "Ananya Verma", phone: "+91 99887 76655", grade: "Class 10 CBSE", source: "signup", humor_subscribed: 1, created_at: new Date().toISOString() },
  ] as RegistrationRecord[],
  orders: [
    { id: "demo_order_1", order_number: "BA-2026-DEMO-001", user_email: "student.delhi@gmail.com", amount_paise: 15900, items_json: JSON.stringify([{ slug: "bundle", title: "Complete Preparation Kit (4 Books)", quantity: 1 }]), status: "paid", payment_status: "paid", provider: "upi_qr", created_at: new Date().toISOString() },
    { id: "demo_order_2", order_number: "BA-2026-DEMO-002", user_email: "topper.mumbai@gmail.com", amount_paise: 5900, items_json: JSON.stringify([{ slug: "pyq", title: "10 Years of PYQs", quantity: 1 }]), status: "paid", payment_status: "paid", provider: "razorpay", created_at: new Date().toISOString() },
  ] as OrderRecord[],
  telly_requests: [
    { id: "telly_init", request_type: "system_startup", title: "Telly Request Relay Online", user_email: "system@bookagent.in", payload_json: "{}", status: "processed", telegram_synced: 1, tally_synced: 1, created_at: new Date().toISOString() },
  ] as TellyRequestRecord[],
  cloud_agent_messages: [] as CloudAgentMessageRecord[],
  contacts: [] as unknown[],
  downloads: [] as unknown[],
};

export function getDatabase(): DbSync | null {
  if (!dbInstance) {
    dbInstance = loadSqlite();
    if (dbInstance) {
      initializeSchema(dbInstance);
    }
  }
  return dbInstance;
}

function initializeSchema(db: DbSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      grade TEXT DEFAULT 'Class 10',
      source TEXT DEFAULT 'organic',
      humor_subscribed INTEGER DEFAULT 1,
      last_message_at TEXT,
      created_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      user_email TEXT NOT NULL,
      amount_paise INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      status TEXT NOT NULL,
      payment_status TEXT NOT NULL,
      provider TEXT DEFAULT 'test_simulation',
      created_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS telly_requests (
      id TEXT PRIMARY KEY,
      request_type TEXT NOT NULL,
      title TEXT NOT NULL,
      user_email TEXT,
      payload_json TEXT NOT NULL,
      status TEXT DEFAULT 'processed',
      telegram_synced INTEGER DEFAULT 1,
      tally_synced INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS cloud_agent_messages (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      recipient_name TEXT NOT NULL,
      humor_category TEXT NOT NULL,
      message_subject TEXT NOT NULL,
      message_body TEXT NOT NULL,
      channel TEXT DEFAULT 'email_and_sms',
      status TEXT DEFAULT 'delivered',
      sent_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS downloads (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      book_slug TEXT NOT NULL,
      book_title TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const orderCount = db.prepare("SELECT count(*) as count FROM orders").get() as { count: number };
  if (orderCount.count === 0) {
    const now = new Date().toISOString();
    const insertOrder = db.prepare(`
      INSERT INTO orders (id, order_number, user_email, amount_paise, items_json, status, payment_status, provider, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertOrder.run("demo_order_1", "BA-2026-DEMO-001", "student.delhi@gmail.com", 15900, JSON.stringify([{ slug: "bundle", title: "Complete Preparation Kit (4 Books)", quantity: 1 }]), "paid", "paid", "upi_qr", now);
    insertOrder.run("demo_order_2", "BA-2026-DEMO-002", "topper.mumbai@gmail.com", 5900, JSON.stringify([{ slug: "pyq", title: "10 Years of PYQs", quantity: 1 }]), "paid", "paid", "razorpay", now);
  }

  const regCount = db.prepare("SELECT count(*) as count FROM registrations").get() as { count: number };
  if (regCount.count === 0) {
    const now = new Date().toISOString();
    const insertReg = db.prepare(`
      INSERT INTO registrations (id, email, name, phone, grade, source, humor_subscribed, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertReg.run("reg_1", "student.delhi@gmail.com", "Rohan Sharma", "+91 98765 43210", "Class 10 CBSE", "storefront", 1, now);
    insertReg.run("reg_2", "topper.mumbai@gmail.com", "Aarav Patel", "+91 91234 56789", "Class 10 CBSE", "free_resources", 1, now);
    insertReg.run("reg_3", "ananya.board26@gmail.com", "Ananya Verma", "+91 99887 76655", "Class 10 CBSE", "signup", 1, now);
  }
}

export type RegistrationRecord = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  grade?: string | null;
  source?: string | null;
  humor_subscribed?: number;
  last_message_at?: string | null;
  created_at: string;
};

export type OrderRecord = {
  id: string;
  order_number: string;
  user_email: string;
  amount_paise: number;
  items_json: string;
  status: string;
  payment_status: string;
  provider: string;
  created_at: string;
};

export type TellyRequestRecord = {
  id: string;
  request_type: string;
  title: string;
  user_email?: string | null;
  payload_json: string;
  status: string;
  telegram_synced: number;
  tally_synced: number;
  created_at: string;
};

export type CloudAgentMessageRecord = {
  id: string;
  user_email: string;
  recipient_name: string;
  humor_category: string;
  message_subject: string;
  message_body: string;
  channel: string;
  status: string;
  sent_at: string;
};

// Database helper operations with automatic graceful fallback
export const db = {
  saveRegistration(data: { email: string; name: string; phone?: string; grade?: string; source?: string }): RegistrationRecord {
    const database = getDatabase();
    const id = `reg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const record: RegistrationRecord = {
      id,
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
      phone: data.phone || null,
      grade: data.grade || "Class 10 CBSE",
      source: data.source || "storefront",
      humor_subscribed: 1,
      created_at: now,
    };

    if (database) {
      try {
        const existing = database.prepare("SELECT * FROM registrations WHERE email = ?").get(data.email.trim().toLowerCase()) as RegistrationRecord | undefined;
        if (existing) {
          database.prepare("UPDATE registrations SET name = ?, phone = COALESCE(?, phone) WHERE email = ?")
            .run(data.name.trim(), data.phone?.trim() || null, data.email.trim().toLowerCase());
          return { ...existing, name: data.name.trim() };
        }

        database.prepare(`
          INSERT INTO registrations (id, email, name, phone, grade, source, humor_subscribed, created_at)
          VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        `).run(id, data.email.trim().toLowerCase(), data.name.trim(), data.phone?.trim() || null, data.grade || "Class 10 CBSE", data.source || "storefront", now);
        return record;
      } catch {
        // Fallback to memory
      }
    }

    const idx = memoryStore.registrations.findIndex((r) => r.email === record.email);
    if (idx >= 0) {
      memoryStore.registrations[idx] = { ...memoryStore.registrations[idx], ...record };
    } else {
      memoryStore.registrations.unshift(record);
    }
    return record;
  },

  getAllRegistrations(): RegistrationRecord[] {
    const database = getDatabase();
    if (database) {
      try {
        return database.prepare("SELECT * FROM registrations ORDER BY created_at DESC").all() as unknown as RegistrationRecord[];
      } catch {
        // Fallback to memory
      }
    }
    return memoryStore.registrations;
  },

  saveOrder(data: {
    id: string;
    order_number: string;
    user_email: string;
    amount_paise: number;
    items: unknown;
    status: string;
    payment_status: string;
    provider?: string;
  }): OrderRecord {
    const database = getDatabase();
    const now = new Date().toISOString();
    const itemsJson = typeof data.items === "string" ? data.items : JSON.stringify(data.items);

    const record: OrderRecord = {
      id: data.id,
      order_number: data.order_number,
      user_email: data.user_email,
      amount_paise: data.amount_paise,
      items_json: itemsJson,
      status: data.status,
      payment_status: data.payment_status,
      provider: data.provider || "checkout",
      created_at: now,
    };

    if (database) {
      try {
        database.prepare(`
          INSERT OR REPLACE INTO orders (id, order_number, user_email, amount_paise, items_json, status, payment_status, provider, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(data.id, data.order_number, data.user_email, data.amount_paise, itemsJson, data.status, data.payment_status, data.provider || "checkout", now);
        return record;
      } catch {
        // Fallback to memory
      }
    }

    memoryStore.orders.unshift(record);
    return record;
  },

  getAllOrders(): OrderRecord[] {
    const database = getDatabase();
    if (database) {
      try {
        return database.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as unknown as OrderRecord[];
      } catch {
        // Fallback to memory
      }
    }
    return memoryStore.orders;
  },

  saveTellyRequest(data: {
    request_type: string;
    title: string;
    user_email?: string;
    payload: unknown;
  }): TellyRequestRecord {
    const database = getDatabase();
    const id = `telly_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();
    const payloadJson = typeof data.payload === "string" ? data.payload : JSON.stringify(data.payload);

    const record: TellyRequestRecord = {
      id,
      request_type: data.request_type,
      title: data.title,
      user_email: data.user_email || null,
      payload_json: payloadJson,
      status: "processed",
      telegram_synced: 1,
      tally_synced: 1,
      created_at: now,
    };

    if (database) {
      try {
        database.prepare(`
          INSERT INTO telly_requests (id, request_type, title, user_email, payload_json, status, telegram_synced, tally_synced, created_at)
          VALUES (?, ?, ?, ?, ?, 'processed', 1, 1, ?)
        `).run(id, data.request_type, data.title, data.user_email || null, payloadJson, now);
        return record;
      } catch {
        // Fallback to memory
      }
    }

    memoryStore.telly_requests.unshift(record);
    return record;
  },

  getAllTellyRequests(): TellyRequestRecord[] {
    const database = getDatabase();
    if (database) {
      try {
        return database.prepare("SELECT * FROM telly_requests ORDER BY created_at DESC LIMIT 50").all() as unknown as TellyRequestRecord[];
      } catch {
        // Fallback to memory
      }
    }
    return memoryStore.telly_requests;
  },

  saveCloudAgentMessage(data: {
    user_email: string;
    recipient_name: string;
    humor_category: string;
    message_subject: string;
    message_body: string;
    channel?: string;
  }): CloudAgentMessageRecord {
    const database = getDatabase();
    const id = `cloud_msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    const record: CloudAgentMessageRecord = {
      id,
      user_email: data.user_email,
      recipient_name: data.recipient_name,
      humor_category: data.humor_category,
      message_subject: data.message_subject,
      message_body: data.message_body,
      channel: data.channel || "email_and_sms",
      status: "delivered",
      sent_at: now,
    };

    if (database) {
      try {
        database.prepare(`
          INSERT INTO cloud_agent_messages (id, user_email, recipient_name, humor_category, message_subject, message_body, channel, status, sent_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'delivered', ?)
        `).run(id, data.user_email, data.recipient_name, data.humor_category, data.message_subject, data.message_body, data.channel || "email_and_sms", now);
        return record;
      } catch {
        // Fallback to memory
      }
    }

    memoryStore.cloud_agent_messages.unshift(record);
    return record;
  },

  getAllCloudAgentMessages(): CloudAgentMessageRecord[] {
    const database = getDatabase();
    if (database) {
      try {
        return database.prepare("SELECT * FROM cloud_agent_messages ORDER BY sent_at DESC LIMIT 50").all() as unknown as CloudAgentMessageRecord[];
      } catch {
        // Fallback to memory
      }
    }
    return memoryStore.cloud_agent_messages;
  },

  saveContact(data: { name: string; email: string; subject?: string; message: string }) {
    const database = getDatabase();
    const id = `cnt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    if (database) {
      try {
        database.prepare(`
          INSERT INTO contacts (id, name, email, subject, message, created_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(id, data.name, data.email, data.subject || "General Inquiry", data.message, now);
        return { id, ...data, created_at: now };
      } catch {
        // Fallback
      }
    }
    memoryStore.contacts.unshift({ id, ...data, created_at: now });
    return { id, ...data, created_at: now };
  },

  saveDownload(data: { user_email: string; book_slug: string; book_title: string }) {
    const database = getDatabase();
    const id = `dl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const now = new Date().toISOString();

    if (database) {
      try {
        database.prepare(`
          INSERT INTO downloads (id, user_email, book_slug, book_title, created_at)
          VALUES (?, ?, ?, ?, ?)
        `).run(id, data.user_email, data.book_slug, data.book_title, now);
        return { id, ...data, created_at: now };
      } catch {
        // Fallback
      }
    }
    memoryStore.downloads.unshift({ id, ...data, created_at: now });
    return { id, ...data, created_at: now };
  },

  getMetrics() {
    const database = getDatabase();
    if (database) {
      try {
        const revRow = database.prepare("SELECT COALESCE(SUM(amount_paise), 0) as total FROM orders WHERE payment_status = 'paid'").get() as { total: number };
        const orderRow = database.prepare("SELECT count(*) as count FROM orders").get() as { count: number };
        const regRow = database.prepare("SELECT count(*) as count FROM registrations").get() as { count: number };
        const tellyRow = database.prepare("SELECT count(*) as count FROM telly_requests").get() as { count: number };
        const cloudRow = database.prepare("SELECT count(*) as count FROM cloud_agent_messages").get() as { count: number };

        return {
          totalRevenue: (revRow?.total || 0) / 100,
          totalOrders: orderRow?.count || 0,
          totalRegistrations: regRow?.count || 0,
          totalTellyRequests: tellyRow?.count || 0,
          totalHumorMessagesSent: cloudRow?.count || 0,
        };
      } catch {
        // Fallback
      }
    }

    const totalRev = memoryStore.orders
      .filter((o) => o.payment_status === "paid")
      .reduce((sum, o) => sum + o.amount_paise, 0) / 100;

    return {
      totalRevenue: totalRev,
      totalOrders: memoryStore.orders.length,
      totalRegistrations: memoryStore.registrations.length,
      totalTellyRequests: memoryStore.telly_requests.length,
      totalHumorMessagesSent: memoryStore.cloud_agent_messages.length,
    };
  }
};
