  import { NextRequest, NextResponse } from 'next/server';
  import { getServerSession } from 'next-auth/next';
  import { z } from 'zod';
  import { authOptions } from '@/lib/auth';
  import prisma from '@/lib/prisma';

  export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ message: 'ไม่ได้รับอนุญาต' }, { status: 401 });
    }

    try {
      console.log('🔍 Fetching profile for user:', session.user.id);

      const studentProfile = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        include: {
          user: {
            select: {
              nationalId: true,
              email: true,
            },
          },
        },
      });

      if (!studentProfile) {
        console.log('❌ Profile not found for user:', session.user.id);
        return NextResponse.json({ message: 'ไม่พบโปรไฟล์' }, { status: 404 });
      }

      console.log('✅ Profile found:', {
        id: studentProfile.id,
        name: `${studentProfile.firstName} ${studentProfile.lastName}`,
        email: studentProfile.user.email,
      });

      return NextResponse.json(studentProfile);
    } catch (error) {
      console.error('💥 เกิดข้อผิดพลาดในการดึงข้อมูลโปรไฟล์นักเรียน:', error);
      return NextResponse.json({ message: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' }, { status: 500 });
    }
  }

  const profileUpdateSchema = z.object({
    // ข้อมูลจาก User model (ไม่ควรให้แก้ไขผ่าน endpoint นี้โดยตรง แต่รับค่ามาได้)
    nationalId: z.string().optional(),
    email: z.string().email('รูปแบบอีเมลไม่ถูกต้อง').optional(),

    // ข้อมูลส่วนตัว
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    fullName: z.string().optional(), // Added from signup
    dateofbirth: z.string().optional(),
    lasercode: z.string().optional(), // Added from signup
    // ข้อมูลที่อยู่
    district: z.string().optional(),
    amphoe: z.string().optional(),
    province: z.string().optional(),
    postalCode: z.string().optional(),
    
    // ข้อมูลติดต่อ
    phone1: z.string().optional(),
    phone2: z.string().optional(),
    
    // ข้อมูลโรงเรียน
    school: z.string().optional(),
    schoolProvince: z.string().optional(),
    
    // โครงการที่สนใจ
    program1: z.string().optional(),
    program2: z.string().optional(),
    
    // ข้อมูลผู้ปกครอง
    fatherPhone: z.string().optional(),
    fatherWorkPhone: z.string().optional(),
    motherPhone: z.string().optional(),
    motherWorkPhone: z.string().optional(),
    guardianPhone: z.string().optional(),
    
    // ผลการเรียน
    gpaxScore: z.number().min(0).max(4).nullable().optional(),
    mathScore: z.number().min(0).max(4).nullable().optional(),
    scienceScore: z.number().min(0).max(4).nullable().optional(),
    englishScore: z.number().min(0).max(4).nullable().optional(),
    
    // ข้อมูลการชำระเงิน
    paymentMethod: z.string().optional(),
    paymentStatus: z.string().optional(),

    // อื่นๆ
    pdpaAccepted: z.boolean().optional(),

    // --- Fields from the Excel file that are NOT in the current StudentProfile schema ---
    // These are added to the validation schema to match the get-info endpoint,
    // but they won't be saved to the database unless the Prisma schema is updated.
    titleThai: z.string().optional(),
    titleEnglish: z.string().optional(),
    firstNameEnglish: z.string().optional(),
    lastNameEnglish: z.string().optional(),
    gender: z.string().optional(),
    nationality: z.string().optional(),
    ethnicity: z.string().optional(),
    houseNumber: z.string().optional(),
    village: z.string().optional(),
    moo: z.string().optional(),
    soi: z.string().optional(),
    road: z.string().optional(),
    parentStatus: z.string().optional(),
    fatherTitle: z.string().optional(),
    fatherLastName: z.string().optional(),
    fatherAge: z.string().optional(),
    fatherEducation: z.string().optional(),
    fatherIncome: z.string().optional(),
    fatherEmail: z.string().optional(),
    motherTitle: z.string().optional(),
    motherLastName: z.string().optional(),
    motherAge: z.string().optional(),
    motherEducation: z.string().optional(),
    motherIncome: z.string().optional(),
    motherEmail: z.string().optional(),
    guardianName: z.string().optional(),
    guardianRelation: z.string().optional(),
    confirmationStatus: z.string().optional(),
    documentDeliveryMethod: z.string().optional(),
    chulaQualificationStatus: z.string().optional(),
    vmvQualificationStatus: z.string().optional(),
    pswQualificationStatus: z.string().optional(),
  });

  export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'STUDENT') {
      return NextResponse.json({ message: 'ไม่ได้รับอนุญาต' }, { status: 401 });
    }

    try {
      const body = await request.json();
      console.log('📥 Received profile update:', body);

      const validation = profileUpdateSchema.safeParse(body);

      if (!validation.success) {
        console.log('❌ Validation failed:', validation.error.flatten().fieldErrors);
        return NextResponse.json({ message: 'ข้อมูลไม่ถูกต้อง', errors: validation.error.flatten().fieldErrors }, { status: 400 });
      }

      const { 
        nationalId, email, // User model fields
        fullName, lasercode, // Fields from signup, but not in StudentProfile schema
        // Fields not in StudentProfile schema
        titleThai, titleEnglish, firstNameEnglish, lastNameEnglish, gender,
        nationality, ethnicity, houseNumber, village, moo, soi, road,
        parentStatus, fatherTitle, fatherLastName, fatherAge, fatherEducation,
        fatherIncome, fatherEmail, motherTitle, motherLastName, motherAge,
        motherEducation, motherIncome, motherEmail, guardianName, guardianRelation,
        confirmationStatus, documentDeliveryMethod, chulaQualificationStatus,
        vmvQualificationStatus, pswQualificationStatus,
        ...studentProfileData // The rest are for StudentProfile
      } = validation.data;

      // Although nationalId and email are in the schema, we should not allow
      // them to be updated via this endpoint to maintain data integrity.
      // The user's email and nationalId are tied to their session and authentication.
      // If you need to update them, it's better to have a separate, more secure process.
      // The same applies to fields like `fullName` and `lasercode` if they are not part of the StudentProfile model.
      
      // We can, however, update the related User model if needed, but it's excluded here for safety.
      // Example for updating user email (if you decide to allow it):
      /*
      if (email && email !== session.user.email) {
        await prisma.user.update({
          where: { id: session.user.id },
          data: { email },
        });
      }
      */

      console.log('💾 Upserting profile for user:', session.user.id);
      console.log('📝 Data for StudentProfile:', studentProfileData);

      // Use upsert to either create a new profile or update an existing one.
      // We only pass `studentProfileData` which contains fields that exist in the StudentProfile model.
      const updatedProfile = await prisma.studentProfile.upsert({
        where: { userId: session.user.id },
        update: { 
          ...studentProfileData,
        },
        create: { // Data to use if the record is NOT found
          userId: session.user.id,
          ...studentProfileData,
          // If your Prisma schema has non-optional fields that are not in `studentProfileData`,
          // you must provide default values for them here. For example:
          // firstName: studentProfileData.firstName || '',
          // lastName: studentProfileData.lastName || '',
          // etc.
        },
        include: {
          user: {
            select: {
              nationalId: true,
              email: true,
            },
          },
        },
      });

      console.log('✅ Profile updated successfully:', {
        id: updatedProfile.id,
        name: `${updatedProfile.firstName} ${updatedProfile.lastName}`,
      });

      return NextResponse.json(updatedProfile);

    } catch (error) {
      console.error('💥 เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์นักเรียน:', error);
      return NextResponse.json({ message: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' }, { status: 500 });
    }
  }