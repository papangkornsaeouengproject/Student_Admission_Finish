import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { z } from 'zod';

// Schema ครบฟิลด์ที่ต้องใช้จริง
const signupSchema = z.object({
  nationalId: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),

  firstName: z.string().optional(),
  lastName: z.string().optional(),
  fullName: z.string().optional(),

  dateofbirth: z.string().optional(),
  lasercode: z.string().optional(),

  district: z.string().optional(),
  amphoe: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),

  phone1: z.string().optional(),
  phone2: z.string().optional(),

  school: z.string().optional(),
  schoolProvince: z.string().optional(),

  program1: z.string().optional(),
  program2: z.string().optional(),

  fatherPhone: z.string().optional(),
  fatherWorkPhone: z.string().optional(),
  motherPhone: z.string().optional(),
  motherWorkPhone: z.string().optional(),
  guardianPhone: z.string().optional(),

  gpaxScore: z.number().optional(),
  mathScore: z.number().optional(),
  scienceScore: z.number().optional(),
  englishScore: z.number().optional(),

  paymentMethod: z.string().optional(),
  paymentStatus: z.string().optional(),

  pdpaAccepted: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = signupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid input', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = validation.data;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ nationalId: data.nationalId }, { email: data.email }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this National ID or Email already exists' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Mapping ให้ครบทุกฟิลด์ตาม Prisma schema
    const profileData = {
      nationalId: data.nationalId,
      email: data.email,

      firstName: data.firstName || null,
      lastName: data.lastName || null,
      fullName: data.fullName || `${data.firstName || ''} ${data.lastName || ''}`.trim(),

      dateofbirth: data.dateofbirth || null,
      lasercode: data.lasercode || null,

      district: data.district || null,
      amphoe: data.amphoe || null,
      province: data.province || null,
      postalCode: data.postalCode || null,

      phone1: data.phone1 || null,
      phone2: data.phone2 || null,

      school: data.school || null,
      schoolProvince: data.schoolProvince || null,

      program1: data.program1 || null,
      program2: data.program2 || null,

      fatherPhone: data.fatherPhone || null,
      fatherWorkPhone: data.fatherWorkPhone || null,
      motherPhone: data.motherPhone || null,
      motherWorkPhone: data.motherWorkPhone || null,
      guardianPhone: data.guardianPhone || null,

      gpaxScore: data.gpaxScore ?? 0,
      mathScore: data.mathScore ?? null,
      scienceScore: data.scienceScore ?? null,
      englishScore: data.englishScore ?? null,

      paymentMethod: data.paymentMethod || null,
      paymentStatus: data.paymentStatus || null,

      pdpaAccepted: data.pdpaAccepted ?? false,
    };

    const newUser = await prisma.user.create({
      data: {
        nationalId: data.nationalId,
        email: data.email,
        password: hashedPassword,
        role: UserRole.STUDENT,
        studentProfile: { create: profileData },
      },
      include: { studentProfile: true },
    });

    return NextResponse.json(
      { message: 'Student registered successfully', user: newUser },
      { status: 201 }
    );

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 }
    );
  }
}
