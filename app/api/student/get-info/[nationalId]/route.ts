import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import * as XLSX from 'xlsx';

export async function GET(
  req: Request,
  context: { params: Promise<{ nationalId: string }> }
) {
  try {
    const { nationalId } = await context.params;

    console.log('🔍 API Called - National ID:', nationalId);

    // ตรวจสอบ format
    if (!nationalId || !/^\d{13}$/.test(nationalId)) {
      return NextResponse.json(
        { message: 'รูปแบบเลขบัตรประชาชนไม่ถูกต้อง ต้องเป็น 13 หลัก' },
        { status: 400 }
      );
    }

    // หา path ของไฟล์
    const filePath = path.join(process.cwd(), 'public', 'data', 'applicants-data.xlsx');
    
    console.log('📄 File path:', filePath);
    console.log('📁 File exists?', fs.existsSync(filePath));

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { message: 'ไม่พบไฟล์ข้อมูลนักเรียน' },
        { status: 500 }
      );
    }

    // อ่านไฟล์เป็น Buffer
    console.log('📖 Reading file as buffer...');
    const fileBuffer = fs.readFileSync(filePath);
    
    // แปลง Buffer เป็น workbook
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data: any[] = XLSX.utils.sheet_to_json(worksheet);

    console.log('✅ Excel loaded successfully');
    console.log('📊 Total records:', data.length);

    if (data.length > 0) {
      console.log('🔑 Column names:', Object.keys(data[0]));
    }

    // ค้นหานักเรียนจากเลขบัตรประชาชน
    const student = data.find((item: any) => {
      const id = String(item['เลขประจำตัวประชาชน'] || '').trim();
      return id === nationalId;
    });

    if (!student) {
      console.log('❌ Student not found for ID:', nationalId);
      return NextResponse.json(
        { message: 'ไม่พบข้อมูลนักเรียนในระบบ กรุณาตรวจสอบเลขบัตรประชาชน' },
        { status: 404 }
      );
    }

    console.log('✅ Student found!');

    // ✅ แปลงข้อมูลจาก Excel (67 ฟิลด์) → ฟอร์แมตที่ใช้ในระบบ
    const normalizedData = {
      // ข้อมูลพื้นฐาน
      nationalId: String(student['เลขประจำตัวประชาชน'] || '').trim(),
      
      // ชื่อ-นามสกุล
      titleThai: student['คำนำหน้าชื่อ'] || '',
      firstName: student['ชื่อ'] || '',
      lastName: student['นามสกุล'] || '',
      titleEnglish: student['คำนำหน้าชื่อภาษาอังกฤษ'] || '',
      firstNameEnglish: student['ชื่อภาษาอังกฤษ'] || '',
      lastNameEnglish: student['นามสกุลภาษาอังกฤษ'] || '',
      
      // ข้อมูลส่วนตัว
      gender: student['เพศ'] || '',
      birthDate: student['วันเดือนปีเกิด'] || '',
      nationality: student['สัญชาติ'] || '',
      ethnicity: student['เชื้อชาติ'] || '',
      
      // ที่อยู่
      houseNumber: student['เลขที่'] || '',
      village: student['หมู่บ้าน/อาคาร/ตึก'] || '',
      moo: student['หมู่'] || '',
      soi: student['ซอย'] || '',
      road: student['ถนน'] || '',
      district: student['ตำบล/แขวง'] || '',
      amphoe: student['อำเภอ/เขต'] || '',
      province: student['จังหวัด'] || '',
      postalCode: student['รหัสไปรษณีย์'] || '',
      
      // ติดต่อ
      email: student['อีเมล'] || '',
      phone1: student['หมายเลขโทรศัพท์ 1'] || '',
      phone2: student['หมายเลขโทรศัพท์ 2'] || '',
      
      // โรงเรียน
      school: student['โรงเรียนปัจจุบัน'] || '',
      schoolProvince: student['จังหวัดโรงเรียนปัจจุบัน'] || '',
      
      // โครงการ
      program1: student['โครงการ วมว อันดับ 1'] || '',
      program2: student['โครงการ วมว อันดับ 2'] || '',
      
      // ข้อมูลบิดา
      parentStatus: student['สถานภาพของบิดามารดา'] || '',
      fatherTitle: student['คำนำหน้าชื่อ - ชื่อบิดา'] || '',
      fatherLastName: student['นามสกุลบิดา'] || '',
      fatherAge: student['อายุบิดา'] || '',
      fatherEducation: student['วุฒิการศึกษาของบิดา'] || '',
      fatherIncome: student['รายได้ต่อเดือนของบิดา'] || '',
      fatherPhone: student['หมายเลขโทรศัพท์มือถือของบิดา'] || '',
      fatherWorkPhone: student['หมายเลขโทรศัพท์ที่ทำงานของบิดา'] || '',
      fatherEmail: student['อีเมลของบิดา'] || '',
      
      // ข้อมูลมารดา
      motherTitle: student['คำนำหน้าชื่อ - ชื่อมารดา'] || '',
      motherLastName: student['นามสกุลมารดา'] || '',
      motherAge: student['อายุมารดา'] || '',
      motherEducation: student['วุฒิการศึกษาของมารดา'] || '',
      motherIncome: student['รายได้ต่อเดือนของมารดา'] || '',
      motherPhone: student['หมายเลขโทรศัพท์มือถือของมารดา'] || '',
      motherWorkPhone: student['หมายเลขโทรศัพท์ที่ทำงานของมารดา'] || '',
      motherEmail: student['อีเมลของมารดา'] || '',
      
      // ผู้ปกครอง
      guardianName: student['ชื่อ-สกุลผู้ปกครอง'] || '',
      guardianRelation: student['ความสัมพันธ์'] || '',
      guardianPhone: student['หมายเลขโทรศัพท์มือถือผู้ปกครอง'] || '',
      guardianEmail: student['อีเมลผู้ปกครอง'] || '',
      
      // ผลการเรียน
      gpaxScore: parseFloat(student['ผลการเรียนเฉลี่ยรวม']) || 0,
      mathScore: parseFloat(student['ผลการเรียนเฉลี่ยคณิตศาสตร์']) || 0,
      scienceScore: parseFloat(student['ผลการเรียนเฉลี่ยวิทยาศาสตร์']) || 0,
      englishScore: parseFloat(student['ผลการเรียนเฉลี่ยภาษาอังกฤษ']) || 0,
      
      // การชำระเงิน
      paymentMethod: student['วิธีการชำระค่าธรรมเนียม'] || '',
      paymentStatus: student['สถานะการชำระค่าธรรมเนียม'] || '',
      
      // สถานะต่างๆ
      confirmationStatus: student['สถานะการยืนยันข้อมูล'] || '',
      documentDeliveryMethod: student['วิธีการส่งเอกสาร'] || '',
      chulaQualificationStatus: student['สถานะการตรวจคุณสมบัติโครงการจุฬาภรณราขวิทยาลัย'] || '',
      vmvQualificationStatus: student['สถานะการตรวจคุณสมบัติโครงการ วมว.'] || '',
      pswQualificationStatus: student['สถานะการตรวจคุณสมบัติ พสวท.'] || '',
    };

    console.log('📤 Returning data for:', normalizedData.firstName, normalizedData.lastName);
    return NextResponse.json(normalizedData);

  } catch (error) {
    console.error('💥 ERROR:', error);
    
    return NextResponse.json(
      {
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูล',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}