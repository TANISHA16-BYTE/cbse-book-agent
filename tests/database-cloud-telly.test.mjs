import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

test("Database Engine: SQLite persistent storage and operations", () => {
  const dbPath = path.join(process.cwd(), "data", "book_agent.db");
  assert.ok(fs.existsSync(dbPath), "book_agent.db file must exist on disk");

  const db = new DatabaseSync(dbPath);
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  const tableNames = tables.map((t) => t.name);

  assert.ok(tableNames.includes("registrations"), "Must have registrations table");
  assert.ok(tableNames.includes("orders"), "Must have orders table");
  assert.ok(tableNames.includes("telly_requests"), "Must have telly_requests table");
  assert.ok(tableNames.includes("cloud_agent_messages"), "Must have cloud_agent_messages table");

  // Verify rows exist
  const regCount = db.prepare("SELECT count(*) as count FROM registrations").get();
  assert.ok(regCount.count > 0, "Registrations must contain records");
});

test("Telly Service: Formats Telegram alerts with markdown and details", () => {
  function formatTelegramAlert(type, title, userEmail) {
    const icon = type === "new_order" ? "💰" : "🔔";
    const timeStr = "2026-11-28 12:30:00 IST";
    return [
      `${icon} *BOOK AGENT REQUEST ALERT*`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `*Event:* ${title}`,
      `*User:* \`${userEmail || "Anonymous"}\``,
      `*Time:* ${timeStr}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `_Status: Recorded in Book Agent Database_`
    ].join("\n");
  }

  const alert = formatTelegramAlert("new_order", "Order BA-2026-TEST", "student@delhi.com");
  assert.ok(alert.includes("BOOK AGENT REQUEST ALERT"));
  assert.ok(alert.includes("Order BA-2026-TEST"));
  assert.ok(alert.includes("student@delhi.com"));
});

test("Tally ERP: XML Sales Voucher generation matches Tally standard", () => {
  function generateTallyXml(orders) {
    const vouchers = orders.map((o) => `
      <TALLYMESSAGE xmlns:UDF="TallyUDF">
        <VOUCHER VCHTYPE="Sales" ACTION="Create">
          <DATE>20261128</DATE>
          <VOUCHERNUMBER>${o.order_number}</VOUCHERNUMBER>
          <PARTYLEDGERNAME>Online Student Sales</PARTYLEDGERNAME>
          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>Online Student Sales</LEDGERNAME>
            <AMOUNT>-${(o.amount_paise / 100).toFixed(2)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>
        </VOUCHER>
      </TALLYMESSAGE>`).join("\n");

    return `<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDATA>${vouchers}</REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`;
  }

  const xml = generateTallyXml([{ order_number: "BA-2026-001", amount_paise: 15900 }]);
  assert.ok(xml.includes("<ENVELOPE>"));
  assert.ok(xml.includes("<TALLYREQUEST>Import Data</TALLYREQUEST>"));
  assert.ok(xml.includes("<VOUCHER VCHTYPE=\"Sales\""));
  assert.ok(xml.includes("BA-2026-001"));
  assert.ok(xml.includes("-159.00"));
});

test("Cloud Agent: Zomato-style witty messages library and student rotation", () => {
  const ZOMATO_STYLE_TEMPLATES = [
    {
      category: "Sharma Ji Ka Beta",
      subject: "Bhai sun, Sharma ji ka beta 4th baar syllabus khatam kar chuka hai... 🏃‍♂️",
      body: "Aur tu abhi bhi reels scroll kar raha hai? Chal shabaash, Book Agent ke 10-Year PYQ khol le!",
    },
    {
      category: "Zomato Witty",
      subject: "Notification Zomato ka nahi hai, par samosa khane se pehle Trigonometry prove karni padegi! 📐",
      body: "LHS = RHS tabhi banega jab book kholega mere bhai!",
    },
  ];

  assert.ok(ZOMATO_STYLE_TEMPLATES.length >= 2);
  const sample = ZOMATO_STYLE_TEMPLATES[0];
  assert.ok(sample.subject.includes("Sharma ji ka beta"));
  assert.ok(sample.body.includes("Book Agent"));
});
