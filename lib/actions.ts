"use server";

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { getSystemSettings } from "@/lib/settings";

export async function getBrandingSettings() {
  return await getSystemSettings();
}


async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") redirect("/login");
  return session;
}

function toSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

async function saveIcon(file: File | null) {
  if (!file || file.size === 0) return null;
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = path.extname(file.name || "icon.png") || ".png";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
  const dir = path.join(process.cwd(), "public", "icons");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, safeName), buffer);
  return `/icons/${safeName}`;
}

export async function createApplication(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const url = String(formData.get("url") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const categoryId = String(formData.get("categoryId") || "").trim() || null;
  const iconName = String(formData.get("iconName") || "AppWindow");
  const color = String(formData.get("color") || "bg-blue-600");
  const isActive = formData.get("isActive") === "on";
  const openInNewTab = formData.get("openInNewTab") === "on";
  const roleIds = formData.getAll("roleIds").map(String);
  const iconUrl = await saveIcon(formData.get("icon") as File | null);

  if (!name || !url) throw new Error("Nama dan URL wajib diisi");

  await prisma.application.create({
    data: {
      name,
      url,
      description,
      categoryId,
      iconUrl,
      iconName,
      color,
      isActive,
      openInNewTab,
      appRoles: { create: roleIds.map((roleId) => ({ roleId })) },
    },
  });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect("/admin");
}

export async function updateApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const url = String(formData.get("url") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const categoryId = String(formData.get("categoryId") || "").trim() || null;
  const iconName = String(formData.get("iconName") || "AppWindow");
  const color = String(formData.get("color") || "bg-blue-600");
  const isActive = formData.get("isActive") === "on";
  const openInNewTab = formData.get("openInNewTab") === "on";
  const roleIds = formData.getAll("roleIds").map(String);
  const newIconUrl = await saveIcon(formData.get("icon") as File | null);

  if (!id || !name || !url) throw new Error("Data tidak lengkap");

  await prisma.$transaction(async (tx) => {
    await tx.applicationRole.deleteMany({ where: { applicationId: id } });
    await tx.application.update({
      where: { id },
      data: {
        name,
        url,
        description,
        categoryId,
        iconName,
        color,
        isActive,
        openInNewTab,
        ...(newIconUrl ? { iconUrl: newIconUrl } : {}),
        appRoles: { create: roleIds.map((roleId) => ({ roleId })) },
      },
    });
  });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect("/admin");
}

export async function deleteApplication(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.application.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect("/admin");
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Nama kategori wajib diisi");
  await prisma.category.create({ data: { name, slug: toSlug(name) } });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}

export async function logClick(applicationId: string) {
  const session = await getServerSession(authOptions);
  await prisma.appClickLog.create({ data: { applicationId, userId: session?.user?.id } });
}

export async function toggleRoleAccess(applicationId: string, roleId: string, allowed: boolean) {
  await requireAdmin();
  if (allowed) {
    await prisma.applicationRole.upsert({
      where: {
        applicationId_roleId: { applicationId, roleId },
      },
      update: {},
      create: { applicationId, roleId },
    });
  } else {
    await prisma.applicationRole.deleteMany({
      where: { applicationId, roleId },
    });
  }
  revalidatePath("/admin");
  revalidatePath("/admin/roles");
  revalidatePath("/dashboard");
}

export async function createRole(name: string, description?: string) {
  await requireAdmin();
  const cleanName = name.trim().toUpperCase();
  if (!cleanName) throw new Error("Nama role tidak boleh kosong");

  // Cegah duplikasi nama role
  const existing = await prisma.role.findUnique({ where: { name: cleanName } });
  if (existing) throw new Error("Role dengan nama tersebut sudah terdaftar");

  await prisma.role.create({
    data: {
      name: cleanName,
      description: description?.trim() || null,
    },
  });

  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
}

export async function deleteRole(roleId: string) {
  await requireAdmin();
  
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw new Error("Role tidak ditemukan");

  // Cegah menghapus role bawaan
  if (role.name === "ADMIN" || role.name === "USER") {
    throw new Error("Role bawaan sistem (ADMIN / USER) tidak dapat dihapus");
  }

  // Setel kembali user yang menggunakan role ini ke 'USER' dan hapus role
  await prisma.$transaction([
    prisma.user.updateMany({
      where: { role: role.name },
      data: { role: "USER" },
    }),
    prisma.role.delete({
      where: { id: roleId },
    })
  ]);

  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
}

export async function createUser(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "USER").trim();
  const department = String(formData.get("department") || "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  if (!name || !email || !password) throw new Error("Nama, email, dan password wajib diisi");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("Email sudah digunakan");

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      department,
      isActive,
    },
  });

  revalidatePath("/admin/users");
}

export async function updateUser(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "USER").trim();
  const department = String(formData.get("department") || "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  if (!id || !name || !email) throw new Error("Data tidak lengkap");

  const existing = await prisma.user.findFirst({
    where: { email, NOT: { id } },
  });
  if (existing) throw new Error("Email sudah digunakan oleh user lain");

  let passwordHash = undefined;
  if (password) {
    passwordHash = await bcrypt.hash(password, 10);
  }

  await prisma.user.update({
    where: { id },
    data: {
      name,
      email,
      role,
      department,
      isActive,
      ...(passwordHash ? { passwordHash } : {}),
    },
  });

  revalidatePath("/admin/users");
}

export async function toggleUserStatus(userId: string, isActive: boolean) {
  await requireAdmin();
  await prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });
  revalidatePath("/admin/users");
}

export async function deleteUser(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));

  const session = await getServerSession(authOptions);
  if (session?.user?.id === id) {
    throw new Error("Anda tidak dapat menghapus akun Anda sendiri");
  }

  await prisma.user.delete({ where: { id } });
  revalidatePath("/admin/users");
}

async function saveBrandingLogo(file: File | null) {
  if (!file || file.size === 0) return null;
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = path.extname(file.name || "logo.png") || ".png";
  const safeName = `branding-logo-${Date.now()}${ext}`;
  const dir = path.join(process.cwd(), "public", "branding");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, safeName), buffer);
  return `/branding/${safeName}`;
}

export async function updateSystemSettings(formData: FormData) {
  await requireAdmin();
  const appName = String(formData.get("appName") || "").trim();
  const appDescription = String(formData.get("appDescription") || "").trim();
  const copyrightText = String(formData.get("copyrightText") || "").trim();
  const logoFile = formData.get("appLogo") as File | null;
  const removeLogo = formData.get("removeLogo") === "true";

  if (!appName) {
    throw new Error("Nama aplikasi wajib diisi");
  }

  const settingsToUpdate = [
    { key: "appName", value: appName },
    { key: "appDescription", value: appDescription },
    { key: "copyrightText", value: copyrightText },
  ];

  if (removeLogo) {
    settingsToUpdate.push({ key: "appLogo", value: "" });
  } else {
    const logoUrl = await saveBrandingLogo(logoFile);
    if (logoUrl) {
      settingsToUpdate.push({ key: "appLogo", value: logoUrl });
    }
  }

  await prisma.$transaction(async (tx) => {
    for (const setting of settingsToUpdate) {
      await tx.systemSetting.upsert({
        where: { key: setting.key },
        update: { value: setting.value },
        create: { key: setting.key, value: setting.value },
      });
    }
  });

  revalidatePath("/");
  revalidatePath("/login");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/branding");

  return { success: true, message: "Pengaturan branding berhasil diperbarui!" };
}

