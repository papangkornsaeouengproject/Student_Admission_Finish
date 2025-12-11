'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, CheckCircle, AlertCircle, Search, User, Mail, School, Award, FileText, Home, Phone, Users } from 'lucide-react';
import Link from 'next/link';

interface StudentData {
  nationalId: string;
  firstName?: string;
  lastName?: string;
  dateofbirth?: string;
  district?: string;
  amphoe?: string;
  province?: string;
  postalCode?: string;
  email: string;
  phone1?: string;
  phone2?: string;
  school?: string;
  schoolProvince?: string;
  program1?: string;
  program2?: string;
  fatherPhone?: string;
  fatherWorkPhone?: string;
  motherPhone?: string;
  motherWorkPhone?: string;
  guardianPhone?: string;
  gpaxScore?: number;
  mathScore?: number;
  scienceScore?: number;
  englishScore?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  pdpaAccepted?: boolean;
  // The following fields from the old interface are not in the new schema.
  // They are commented out to avoid breaking the UI if they are still used for display.
  // If they are no longer needed, they can be removed completely.
  // parentStatus?: string;
  // guardianName?: string;
  // guardianRelation?: string;
}

export default function SignUpPage() {
  const [nationalId, setNationalId] = useState('');
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  
  // PDPA States
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [pdpaAccepted, setPdpaAccepted] = useState(false);
  const pdpaRef = useRef<HTMLDivElement>(null);
  
  const router = useRouter();

  const handlePdpaScroll = () => {
    if (pdpaRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = pdpaRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 10;
      
      if (isAtBottom && !hasScrolledToBottom) {
        setHasScrolledToBottom(true);
      }
    }
  };

  const validateForm = () => {
    if (nationalId.length !== 13) {
      setError('หมายเลขประจำตัวประชาชนต้องเป็น 13 หลัก');
      return false;
    }
    if (!studentData) {
      setError('กรุณาค้นหาข้อมูลนักเรียนก่อน');
      return false;
    }
    if (!studentData.email || !studentData.email.includes('@')) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return false;
    }
    if (password !== confirmPassword) {
      setError('รหัสผ่านไม่ตรงกัน');
      return false;
    }
    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return false;
    }
    if (!pdpaAccepted) {
      setError('กรุณายอมรับเงื่อนไขการใช้บริการและนโยบายความเป็นส่วนตัว');
      return false;
    }
    return true;
  };

  const fetchStudentInfo = async () => {
    if (nationalId.length !== 13) {
      setError('กรุณากรอกเลขประจำตัวประชาชน 13 หลักก่อนค้นหา');
      return;
    }

    setSearching(true);
    setError('');
    setStudentData(null);

    try {
      console.log('🔍 Fetching data for:', nationalId);
      
      const res = await fetch(`/api/student/get-info/${nationalId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json();
      console.log('📦 Response:', data);

      if (!res.ok) {
        setError(data.message || 'ไม่พบข้อมูลนักเรียน');
        setStudentData(null);
      } else {
        setStudentData(data);
        setError('');
        setSuccess('✅ พบข้อมูลนักเรียน! กรุณาตรวจสอบความถูกต้อง');
        setTimeout(() => setSuccess(''), 5000);
      }
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError('เกิดข้อผิดพลาดขณะดึงข้อมูล กรุณาลองใหม่อีกครั้ง');
      setStudentData(null);
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      console.log('📤 Sending signup data...');
      
      const { nationalId: _, email: __, ...restOfStudentData } = studentData!;

      const signupData = {
        nationalId,
        email: studentData!.email,
        password,
        ...studentData,
        ...restOfStudentData,
        pdpaAccepted: true,
      };

      console.log('📦 Signup payload:', signupData);

      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData),
      });

      const data = await response.json();
      console.log('📥 Signup response:', data);

      if (response.ok) {
        setSuccess(data.message || 'สมัครสมาชิกสำเร็จ! กำลังเปลี่ยนหน้า...');
        setTimeout(() => router.push('/login'), 2000);
      } else {
        setError(data.message || 'สมัครสมาชิกไม่สำเร็จ');
      }
    } catch (err) {
      console.error('❌ Signup error:', err);
      setError('เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-indigo-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-12">
            <h1 className="text-3xl font-bold text-white text-center">สมัครสมาชิก</h1>
            <p className="text-blue-100 text-center mt-2 text-sm">ระบบรับสมัครนักเรียน</p>
          </div>

          <div className="px-8 py-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* National ID Search Section */}
              <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-200">
                <label className="block text-gray-900 text-sm font-semibold mb-3 flex items-center gap-2">
                  <User size={18} className="text-blue-600" />
                  ค้นหาข้อมูลด้วยเลขประจำตัวประชาชน
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    value={nationalId}
                    onChange={(e) => {
                      setNationalId(e.target.value.replace(/\D/g, ''));
                      if (studentData) {
                        setStudentData(null);
                      }
                      setSuccess('');
                    }}
                    maxLength={13}
                    placeholder="กรอกเลขบัตรประชาชน 13 หลัก"
                  />
                  <button
                    type="button"
                    onClick={fetchStudentInfo}
                    disabled={searching || nationalId.length !== 13}
                    className="bg-blue-600 text-white px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 transition-all whitespace-nowrap font-semibold"
                  >
                    {searching ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                        กำลังค้นหา...
                      </>
                    ) : (
                      <>
                        <Search size={18} />
                        ค้นหา
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-800 mt-2 font-medium">* กรอกเลขบัตรประชาชนแล้วกดค้นหาเพื่อดึงข้อมูลอัตโนมัติ</p>
              </div>

              {/* Success Message */}
              {success && (
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded flex items-start gap-3">
                  <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-green-800 text-sm font-medium">{success}</span>
                </div>
              )}

              {/* แสดงข้อมูลทั้ง 67 ฟิลด์ */}
              {studentData && (
                <div className="space-y-8">
                  {/* ส่วนที่ 1: ข้อมูลส่วนตัว */}
                  <div className="border-2 border-blue-200 rounded-xl p-6 bg-blue-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <User size={22} className="text-blue-600" />
                      ข้อมูลส่วนตัว
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoField label="เลขบัตรประชาชน" value={studentData.nationalId} />
                      <InfoField label="ชื่อ (ไทย)" value={studentData.firstName} />
                      <InfoField label="นามสกุล (ไทย)" value={studentData.lastName} />
                    </div>
                  </div>

                  {/* ส่วนที่ 2: ที่อยู่ */}
                  <div className="border-2 border-green-200 rounded-xl p-6 bg-green-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Home size={22} className="text-green-600" />
                      ที่อยู่ปัจจุบัน
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <InfoField label="ตำบล/แขวง" value={studentData.district} />
                      <InfoField label="อำเภอ/เขต" value={studentData.amphoe} />
                      <InfoField label="จังหวัด" value={studentData.province} />
                      <InfoField label="รหัสไปรษณีย์" value={studentData.postalCode} />
                    </div>
                  </div>

                  {/* ส่วนที่ 3: ข้อมูลติดต่อ */}
                  <div className="border-2 border-purple-200 rounded-xl p-6 bg-purple-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Phone size={22} className="text-purple-600" />
                      ข้อมูลติดต่อ
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoField label="อีเมล" value={studentData.email} />
                      <InfoField label="หมายเลขโทรศัพท์ 1" value={studentData.phone1} />
                      <InfoField label="หมายเลขโทรศัพท์ 2" value={studentData.phone2} />
                    </div>
                  </div>

                  {/* ส่วนที่ 4: ข้อมูลโรงเรียน */}
                  <div className="border-2 border-orange-200 rounded-xl p-6 bg-orange-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <School size={22} className="text-orange-600" />
                      ข้อมูลโรงเรียน
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoField label="โรงเรียนปัจจุบัน" value={studentData.school} />
                      <InfoField label="จังหวัดโรงเรียน" value={studentData.schoolProvince} />
                    </div>
                  </div>

                  {/* ส่วนที่ 5: โครงการที่สมัคร */}
                  <div className="border-2 border-indigo-200 rounded-xl p-6 bg-indigo-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Award size={22} className="text-indigo-600" />
                      โครงการที่สมัคร
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoField label="โครงการ วมว อันดับ 1" value={studentData.program1} />
                      <InfoField label="โครงการ วมว อันดับ 2" value={studentData.program2} />
                    </div>
                  </div>

                  {/* ส่วนที่ 6: ข้อมูลผู้ปกครอง */}
                  <div className="border-2 border-pink-200 rounded-xl p-6 bg-pink-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Users size={22} className="text-pink-600" />
                      ข้อมูลผู้ปกครอง
                    </h2>
                    
                    <div className="space-y-6">
                      {/* สถานภาพบิดามารดา */}
                      {/* <InfoField label="สถานภาพบิดามารดา" value={studentData.parentStatus} fullWidth /> */}

                      {/* ข้อมูลบิดา */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3 text-sm">ข้อมูลบิดา</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <InfoField label="เบอร์มือถือ" value={studentData.fatherPhone} />
                          <InfoField label="เบอร์ที่ทำงาน" value={studentData.fatherWorkPhone} />
                        </div>
                      </div>

                      {/* ข้อมูลมารดา */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3 text-sm">ข้อมูลมารดา</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <InfoField label="เบอร์มือถือ" value={studentData.motherPhone} />
                          <InfoField label="เบอร์ที่ทำงาน" value={studentData.motherWorkPhone} />
                        </div>
                      </div>

                      {/* ข้อมูลผู้ปกครอง */}
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-3 text-sm">ข้อมูลผู้ปกครอง</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <InfoField label="เบอร์มือถือ" value={studentData.guardianPhone} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ส่วนที่ 7: ผลการเรียน */}
                  <div className="border-2 border-yellow-200 rounded-xl p-6 bg-yellow-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Award size={22} className="text-yellow-600" />
                      ผลการเรียน
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <InfoField label="เกรดเฉลี่ยรวม (GPAX)" value={studentData.gpaxScore?.toFixed(2)} />
                      <InfoField label="คะแนนคณิตศาสตร์" value={studentData.mathScore?.toFixed(2)} />
                      <InfoField label="คะแนนวิทยาศาสตร์" value={studentData.scienceScore?.toFixed(2)} />
                      <InfoField label="คะแนนภาษาอังกฤษ" value={studentData.englishScore?.toFixed(2)} />
                    </div>
                  </div>

                  {/* ส่วนที่ 8: สถานะต่างๆ */}
                  <div className="border-2 border-gray-200 rounded-xl p-6 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <FileText size={22} className="text-gray-600" />
                      สถานะและข้อมูลเพิ่มเติม
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoField label="วิธีชำระเงิน" value={studentData.paymentMethod} />
                      <InfoField label="สถานะการชำระเงิน" value={studentData.paymentStatus} />
                    </div>
                  </div>

                  {/* Password Section */}
                  <div className="border-t-2 border-gray-200 pt-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">ตั้งรหัสผ่าน</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          รหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                          >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-900 text-sm font-semibold mb-2">
                          ยืนยันรหัสผ่าน *
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900"
                          >
                            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PDPA Section */}
                  <div className="border-t-2 border-gray-200 pt-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <FileText size={22} className="text-blue-600" />
                      นโยบายความเป็นส่วนตัว
                    </h2>

                    <div className="relative mb-4">
                      <div
                        ref={pdpaRef}
                        onScroll={handlePdpaScroll}
                        className="h-64 overflow-y-scroll border-2 border-blue-200 rounded-xl p-6 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-inner"
                      >
                        <div className="text-gray-900 space-y-4 text-sm leading-relaxed">
                          <h3 className="font-bold text-lg text-blue-900 mb-3">นโยบายความเป็นส่วนตัว (PDPA)</h3>
                          
                          <p className="font-semibold text-blue-800">1. การเก็บรวบรวมข้อมูลส่วนบุคคล</p>
                          <p>
                            เราจะเก็บรวบรวมข้อมูลส่วนบุคคลของท่าน เช่น ชื่อ-นามสกุล เลขประจำตัวประชาชน วันเกิด ที่อยู่ หมายเลขโทรศัพท์ อีเมล ข้อมูลการศึกษา และข้อมูลอื่นๆ ที่จำเป็นสำหรับการสมัครเข้าศึกษาในสถาบันของเรา
                          </p>

                          <p className="font-semibold text-blue-800">2. วัตถุประสงค์ในการใช้ข้อมูล</p>
                          <p>
                            ข้อมูลส่วนบุคคลของท่านจะถูกนำไปใช้เพื่อวัตถุประสงค์ดังต่อไปนี้:
                          </p>
                          <ul className="list-disc list-inside ml-4 space-y-1">
                            <li>การพิจารณาคุณสมบัติและการคัดเลือกผู้สมัคร</li>
                            <li>การติดต่อสื่อสารเกี่ยวกับการรับสมัครและการสอบเข้า</li>
                            <li>การจัดทำเอกสารและหลักฐานต่างๆ ที่เกี่ยวข้อง</li>
                            <li>การปฏิบัติตามกฎหมายและข้อบังคับที่เกี่ยวข้อง</li>
                            <li>การพัฒนาและปรับปรุงระบบการรับสมัคร</li>
                          </ul>

                          <p className="font-semibold text-blue-800">3. การเปิดเผยข้อมูลส่วนบุคคล</p>
                          <p>
                            เราจะไม่เปิดเผยข้อมูลส่วนบุคคลของท่านต่อบุคคลภายนอก เว้นแต่ได้รับความยินยอมจากท่าน หรือเพื่อปฏิบัติตามกฎหมาย หรือเพื่อป้องกันและระงับอันตรายต่อชีวิต ร่างกาย หรือสุขภาพของท่านหรือบุคคลอื่น
                          </p>

                          <p className="font-semibold text-blue-800">4. ระยะเวลาในการเก็บรักษาข้อมูล</p>
                          <p>
                            เราจะเก็บรักษาข้อมูลส่วนบุคคลของท่านไว้ตามระยะเวลาที่กฎหมายกำหนด และเมื่อสิ้นสุดวัตถุประสงค์ในการประมวลผลแล้ว เราจะทำการลบหรือทำลายข้อมูลดังกล่าว เว้นแต่กฎหมายจะกำหนดไว้เป็นอย่างอื่น
                          </p>

                          <p className="font-semibold text-blue-800">5. สิทธิของเจ้าของข้อมูลส่วนบุคคล</p>
                          <p>
                            ท่านมีสิทธิตามกฎหมายคุ้มครองข้อมูลส่วนบุคคล ดังนี้:
                          </p>
                          <ul className="list-disc list-inside ml-4 space-y-1">
                            <li>สิทธิในการเข้าถึงและขอรับสำเนาข้อมูลส่วนบุคคล</li>
                            <li>สิทธิในการขอแก้ไขข้อมูลส่วนบุคคลให้ถูกต้อง</li>
                            <li>สิทธิในการขอลบหรือทำลายข้อมูลส่วนบุคคล</li>
                            <li>สิทธิในการขอให้ระงับการใช้ข้อมูลส่วนบุคคล</li>
                            <li>สิทธิในการคัดค้านการประมวลผลข้อมูลส่วนบุคคล</li>
                            <li>สิทธิในการถอนความยินยอม</li>
                          </ul>

                          <p className="font-semibold text-blue-800">6. มาตรการรักษาความปลอดภัย</p>
                          <p>
                            เรามีมาตรการรักษาความปลอดภัยของข้อมูลส่วนบุคคลที่เหมาะสม ทั้งมาตรการทางเทคนิคและมาตรการทางบริหารจัดการ เพื่อป้องกันการสูญหาย การเข้าถึง ทำลาย ใช้ แปลง แก้ไข หรือเปิดเผยข้อมูลส่วนบุคคลโดยไม่ได้รับอนุญาต
                          </p>

                          <p className="font-semibold text-blue-800">7. การติดต่อเรา</p>
                          <p>
                            หากท่านมีข้อสงสัยหรือต้องการใช้สิทธิของท่าน กรุณาติดต่อเราได้ที่:<br />
                            อีเมล: privacy@school.ac.th<br />
                            โทรศัพท์: 02-XXX-XXXX
                          </p>

                          <p className="font-semibold text-blue-800 mt-4">เงื่อนไขการใช้บริการ</p>
                          <p>
                            ท่านตกลงและรับทราบว่าการสมัครผ่านระบบนี้ถือเป็นการแสดงเจตนาในการสมัครเข้าศึกษา และท่านจะต้องปฏิบัติตามระเบียบและข้อบังคับของสถาบันอย่างเคร่งครัด การให้ข้อมูลเท็จหรือปกปิดข้อมูลที่สำคัญอาจส่งผลให้การสมัครของท่านถูกยกเลิก
                          </p>

                          <p className="text-blue-900 font-bold mt-6 text-center">
                            กรุณาเลื่อนลงด้านล่างเพื่ออ่านจนครบ
                          </p>
                        </div>
                      </div>

                      {/* Gradient Overlay ตอนยังอ่านไม่จบ */}
                      {!hasScrolledToBottom && (
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none rounded-b-xl flex items-end justify-center pb-2">
                          <div className="animate-bounce text-blue-600 font-semibold text-sm">
                            ⬇ เลื่อนลงเพื่ออ่านต่อ ⬇
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Checkbox ยอมรับ PDPA */}
                    <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                      <input
                        type="checkbox"
                        id="pdpa-accept"
                        checked={pdpaAccepted}
                        onChange={(e) => setPdpaAccepted(e.target.checked)}
                        disabled={!hasScrolledToBottom}
                        className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      />
                      <label
                        htmlFor="pdpa-accept"
                        className={`text-sm leading-relaxed ${
                          hasScrolledToBottom ? 'text-gray-900 cursor-pointer' : 'text-gray-500'
                        }`}
                      >
                        {!hasScrolledToBottom && (
                          <span className="font-bold text-amber-600 block mb-1">
                            ⚠️ กรุณาเลื่อนอ่านข้อความข้างต้นจนจบก่อนยอมรับ
                          </span>
                        )}
                        <span className="font-semibold">
                          ข้าพเจ้ายอมรับ
                        </span>
                        นโยบายความเป็นส่วนตัวและเงื่อนไขการใช้บริการ และยินยอมให้สถาบันเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลของข้าพเจ้าตามวัตถุประสงค์ที่ระบุไว้
                      </label>
                    </div>

                    {pdpaAccepted && (
                      <div className="mt-3 flex items-center gap-2 text-green-600 text-sm font-medium">
                        <CheckCircle size={18} />
                        <span>ยอมรับเงื่อนไขเรียบร้อยแล้ว</span>
                      </div>
                    )}
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded flex items-start gap-3">
                      <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                      <span className="text-red-800 text-sm font-medium">{error}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading || !pdpaAccepted}
                      className="w-full bg-blue-600 text-white py-4 rounded-lg text-lg font-bold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                          กำลังดำเนินการ...
                        </>
                      ) : (
                        'สมัครสมาชิก'
                      )}
                    </button>
                  </div>

                  <div className="text-center text-sm text-gray-800">
                    มีบัญชีอยู่แล้ว? <Link href="/login" className="font-semibold text-blue-600 hover:underline">เข้าสู่ระบบที่นี่</Link>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// Component สำหรับแสดงข้อมูลแต่ละฟิลด์
function InfoField({ label, value, fullWidth = false }: { label: string; value?: string | number; fullWidth?: boolean }) {
  return (
    <div className={fullWidth ? 'col-span-full' : ''}>
      <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
      <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm">
        {value || '-'}
      </div>
    </div>
  );
}