import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();

async function main() {
  await prisma.appClickLog.deleteMany();
  await prisma.userFavorite.deleteMany();
  await prisma.applicationRole.deleteMany();
  await prisma.application.deleteMany();
  await prisma.category.deleteMany();

  const adminPass = await bcrypt.hash("Admin123!", 10);
  const userPass = await bcrypt.hash("User123!", 10);
  await prisma.user.upsert({ where: { email: "admin@apphub.local" }, update: { passwordHash: adminPass, role: "ADMIN", isActive: true }, create: { name: "Admin AppHub", email: "admin@apphub.local", passwordHash: adminPass, role: "ADMIN" } });
  await prisma.user.upsert({ where: { email: "user@apphub.local" }, update: { passwordHash: userPass, role: "USER", isActive: true }, create: { name: "User Demo", email: "user@apphub.local", passwordHash: userPass, role: "USER" } });

  const adminRole = await prisma.role.upsert({ where: { name: "ADMIN" }, update: {}, create: { name: "ADMIN", description: "Administrator" } });
  const userRole = await prisma.role.upsert({ where: { name: "USER" }, update: {}, create: { name: "USER", description: "Regular user" } });
  const catMap: Record<string, string> = {};
  for (const name of ["HR", "Finance", "IT", "Operation", "Reporting"]) {
    const c = await prisma.category.create({ data: { name, slug: name.toLowerCase() } });
    catMap[name] = c.id;
  }

  const samples = [
    ["HRIS", "Absensi, cuti, dan data karyawan", "https://hris.company.local", "HR", "Users", "bg-blue-600"],
    ["Finance Portal", "Reimbursement dan approval finance", "https://finance.company.local", "Finance", "WalletCards", "bg-emerald-600"],
    ["IT Helpdesk", "Ticketing bantuan IT dan request akses", "https://helpdesk.company.local", "IT", "LifeBuoy", "bg-orange-500"],
    ["Power BI Report", "Dashboard performa dan reporting", "https://powerbi.microsoft.com", "Reporting", "BarChart3", "bg-yellow-500"],
    ["Document Center", "Repository dokumen dan template kerja", "https://docs.company.local", "Operation", "FolderOpen", "bg-violet-600"],
    ["Approval System", "Persetujuan dokumen, PR, dan workflow", "https://approval.company.local", "Operation", "BadgeCheck", "bg-rose-600"],
  ];
  for (const [name, description, url, category, iconName, color] of samples) {
    await prisma.application.create({ data: { name, description, url, categoryId: catMap[category], iconName, color, appRoles: { create: [{ roleId: adminRole.id }, { roleId: userRole.id }] } } });
  }
  console.log("Seed selesai. Login admin@apphub.local / Admin123!");
}
main().finally(async () => prisma.$disconnect());
