import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { generateTallyXml } from "@/lib/services/telly-service";

export async function GET() {
  await connection();
  const orders = db.getAllOrders();
  const xml = generateTallyXml(orders);

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Disposition": 'attachment; filename="tally-sales-vouchers.xml"',
      "Cache-Control": "no-store",
    },
  });
}
