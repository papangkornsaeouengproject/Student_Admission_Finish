  'use client';

  import { useSession } from 'next-auth/react';
  import { useRouter, usePathname } from 'next/navigation';
  import { useEffect, useState, ChangeEvent, FormEvent, useCallback } from 'react';
  import type { StudentProfileInput, StudentProfileWithUser } from '@/types/prisma';
  import { User, AlertCircle, CheckCircle, Save, X, Edit2, ArrowLeft, Loader2 } from 'lucide-react';

  // This type represents the data structure for our form.
  // It includes all editable fields from the StudentProfile and some from the User model.
  type ProfileFormData = Partial<Omit<StudentProfileWithUser, 'user' | 'id' | 'createdAt' | 'updatedAt'>> & {
    // Fields from User model
    email: string;
    nationalId: string;

    // Extra fields from Excel that are not in the Prisma schema
    titleEnglish?: string;
    firstNameEnglish?: string;
    lastNameEnglish?: string;
    ethnicity?: string;
    village?: string;
    moo?: string;
    soi?: string;
    parentStatus?: string;
    fatherTitle?: string;
    fatherLastName?: string;
    fatherAge?: string;
    fatherEducation?: string;
    fatherIncome?: string;
    fatherEmail?: string;
    motherTitle?: string;
    motherLastName?: string;
    motherAge?: string;
    motherEducation?: string;
    motherIncome?: string;
    motherEmail?: string;
    guardianName?: string;
    guardianRelation?: string;
    guardianEmail?: string;
    confirmationStatus?: string;
    documentDeliveryMethod?: string;
    chulaQualificationStatus?: string;
    vmvQualificationStatus?: string;
    pswQualificationStatus?: string;
  };

  export default function StudentProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [profile, setProfile] = useState<StudentProfileWithUser | null>(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState<ProfileFormData>({
      // ข้อมูลส่วนตัว
      firstName: '',
      lastName: '',    
      dateofbirth: '',
      // ข้อมูลที่อยู่
      district: '',
      amphoe: '',
      province: '',
      postalCode: '',
      // ข้อมูลติดต่อ
      phone1: '',
      phone2: '',
      // ข้อมูลโรงเรียน
      school: '',
      schoolProvince: '',
      // โครงการที่สนใจ
      program1: '',
      program2: '',
      // ข้อมูลผู้ปกครอง
      fatherPhone: '',
      fatherWorkPhone: '',
      motherPhone: '',
      motherWorkPhone: '',
      guardianPhone: '',
      // ผลการเรียน
      gpaxScore: null,
      mathScore: null,
      scienceScore: null,
      englishScore: null,
      // อื่นๆ
      pdpaAccepted: false,
      // ข้อมูลการชำระเงิน
      paymentMethod: '',
      paymentStatus: '',
      // Fields from Excel
      titleEnglish: '',
      firstNameEnglish: '',
      lastNameEnglish: '',
      ethnicity: '',
      village: '',
      moo: '',
      soi: '',
      parentStatus: '',
      fatherTitle: '',
      fatherLastName: '',
      fatherAge: '',
      fatherEducation: '',
      fatherIncome: '',
      fatherEmail: '',
      motherTitle: '',
      motherLastName: '',
      motherAge: '',
      motherEducation: '',
      motherIncome: '',
      motherEmail: '',
      guardianName: '',
      guardianRelation: '',
      guardianEmail: '',
      email: '', nationalId: '',
    });
    
    useEffect(() => {
      if (status === 'unauthenticated') {
        router.push('/login');
      } else if (status === 'authenticated' && session?.user?.role !== 'STUDENT') {
        router.push('/admin/dashboard');
      }
    }, [status, router, session]);

    const fetchProfile = useCallback(async () => {
      if (status === 'authenticated') {
        const fetchProfile = async () => {
          try {
            setLoadingProfile(true);
            const response = await fetch('/api/student/profile');
            
            if (!response.ok) { 
              // Handle 404 Not Found specifically: It means the user is new.
              if (response.status === 404) {
                setProfile(null); // Ensure profile is null
                // Pre-fill email and nationalId from session for the creation form
                setFormData(prev => ({
                  ...prev,
                  email: session?.user?.email ?? '',
                  nationalId: session.user.nationalId ?? '',
                }));
                setIsEditing(true); // Automatically open edit mode for new users
                return; // Exit fetch logic, no error
              }
              // For other errors, throw to be caught below
              const errorData = await response.json().catch(() => ({ message: 'ไม่สามารถดึงข้อมูลส่วนตัวได้' }));
              throw new Error(errorData.message);
            }

            const data: StudentProfileWithUser = await response.json();
            setProfile(data);
            // Map the fetched data to the form data structure
            setFormData({            // ข้อมูลส่วนตัว
              firstName: data.firstName,
              lastName: data.lastName,            
              dateofbirth: data.dateofbirth,
              // ข้อมูลที่อยู่
              district: data.district,
              amphoe: data.amphoe,
              province: data.province,
              postalCode: data.postalCode,
              // ข้อมูลติดต่อ
              phone1: data.phone1,
              phone2: data.phone2,
              // ข้อมูลโรงเรียน
              school: data.school,
              schoolProvince: data.schoolProvince,
              // โครงการที่สนใจ
              program1: data.program1,
              program2: data.program2,
              // ข้อมูลผู้ปกครอง
              fatherPhone: data.fatherPhone,
              fatherWorkPhone: data.fatherWorkPhone,
              motherPhone: data.motherPhone,
              motherWorkPhone: data.motherWorkPhone,
              guardianPhone: data.guardianPhone,
              // ผลการเรียน
              gpaxScore: data.gpaxScore,
              mathScore: data.mathScore,
              scienceScore: data.scienceScore,
              englishScore: data.englishScore,
              // อื่นๆ
              pdpaAccepted: data.pdpaAccepted,
              // ข้อมูลการชำระเงิน
              paymentMethod: data.paymentMethod,
              paymentStatus: data.paymentStatus,
              // ข้อมูลจาก User model
              email: data.user.email,
              nationalId: data.user.nationalId,
              // --- Map extra fields that might exist on the object but not in the strict type ---
              // These will be undefined if not present, which is handled by the form inputs.
              titleEnglish: (data as any).titleEnglish,
              firstNameEnglish: (data as any).firstNameEnglish,
              lastNameEnglish: (data as any).lastNameEnglish,
              ethnicity: (data as any).ethnicity,
              village: (data as any).village,
              moo: (data as any).moo,
              soi: (data as any).soi,
              parentStatus: (data as any).parentStatus,
              fatherTitle: (data as any).fatherTitle,
              fatherLastName: (data as any).fatherLastName,
              fatherAge: (data as any).fatherAge,
              fatherEducation: (data as any).fatherEducation,
              fatherIncome: (data as any).fatherIncome,
              fatherEmail: (data as any).fatherEmail,
              motherTitle: (data as any).motherTitle,
              motherLastName: (data as any).motherLastName,
              motherAge: (data as any).motherAge,
              motherEducation: (data as any).motherEducation,
              motherIncome: (data as any).motherIncome,
              motherEmail: (data as any).motherEmail,
              guardianName: (data as any).guardianName,
              guardianRelation: (data as any).guardianRelation,
            });
          } catch (err) {
            console.error('Failed to fetch profile:', err);
            setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิดขณะดึงข้อมูล');
          } finally {
            setLoadingProfile(false);
          }
        };
        fetchProfile();
      }
    }, [status, session]);
    
    useEffect(() => {
      fetchProfile();
    }, [fetchProfile]);
    
    const handleEdit = () => {
      if (profile) {
        setFormData({
          // ข้อมูลส่วนตัว
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',        
          dateofbirth: profile.dateofbirth || '',
          // ข้อมูลที่อยู่
          district: profile.district || '',
          amphoe: profile.amphoe || '',
          province: profile.province || '',
          postalCode: profile.postalCode || '',
          // ข้อมูลติดต่อ
          phone1: profile.phone1 || '',
          phone2: profile.phone2 || '',
          // ข้อมูลโรงเรียน
          school: profile.school || '',
          schoolProvince: profile.schoolProvince || '',
          // โครงการที่สนใจ
          program1: profile.program1 || '',
          program2: profile.program2 || '',
          // ข้อมูลผู้ปกครอง
          fatherPhone: profile.fatherPhone || '',
          fatherWorkPhone: profile.fatherWorkPhone || '',
          motherPhone: profile.motherPhone || '',
          motherWorkPhone: profile.motherWorkPhone || '',
          guardianPhone: profile.guardianPhone || '',
          // ผลการเรียน
          gpaxScore: profile.gpaxScore,
          mathScore: profile.mathScore,
          scienceScore: profile.scienceScore,
          englishScore: profile.englishScore,
          // อื่นๆ
          pdpaAccepted: profile.pdpaAccepted,
          // ข้อมูลการชำระเงิน
          paymentMethod: profile.paymentMethod || '',
          paymentStatus: profile.paymentStatus || '',
          // ข้อมูลจาก User model
          email: profile.user.email,
          nationalId: profile.user.nationalId,
          // --- Map extra fields ---
          titleEnglish: (profile as any).titleEnglish || '',
          firstNameEnglish: (profile as any).firstNameEnglish || '',
          lastNameEnglish: (profile as any).lastNameEnglish || '',
          ethnicity: (profile as any).ethnicity || '',
          village: (profile as any).village || '',
          moo: (profile as any).moo || '',
          soi: (profile as any).soi || '',
          parentStatus: (profile as any).parentStatus || '',
          fatherTitle: (profile as any).fatherTitle || '',
          fatherLastName: (profile as any).fatherLastName || '',
          fatherAge: (profile as any).fatherAge || '',
          fatherEducation: (profile as any).fatherEducation || '',
          fatherIncome: (profile as any).fatherIncome || '',
          fatherEmail: (profile as any).fatherEmail || '',
          motherTitle: (profile as any).motherTitle || '',
          motherLastName: (profile as any).motherLastName || '',
          motherAge: (profile as any).motherAge || '',
          motherEducation: (profile as any).motherEducation || '',
          motherIncome: (profile as any).motherIncome || '',
          motherEmail: (profile as any).motherEmail || '',
          guardianName: (profile as any).guardianName || '',
          guardianRelation: (profile as any).guardianRelation || '',
        });
      }
      setIsEditing(true);
    };
    
    const handleCancel = () => {
      setIsEditing(false);
      setError('');
    };
    
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const { name, value, type, checked } = e.target; 
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value,
      }));
    };

    const handlePdpaChange = async (e: ChangeEvent<HTMLInputElement>) => {
      const { checked } = e.target; 
      // ไม่ต้องทำอะไรถ้าค่าเหมือนเดิม
      if (formData.pdpaAccepted === checked) return;
      
      // Optimistically update UI
      setFormData(prev => ({ ...prev, pdpaAccepted: checked }));
      if (profile) {
          setProfile((prev: StudentProfileWithUser | null) => 
              prev ? { ...prev, pdpaAccepted: checked } : null
          );
      }
      
      try {
        // Create a new object for the request body to ensure it has the latest `checked` value
        const updatedData = { ...formData, pdpaAccepted: checked }; 

        const response = await fetch('/api/student/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updatedData),
        });
        if (!response.ok) {
          setFormData(prev => ({ ...prev, pdpaAccepted: !checked })); // Revert on failure
          throw new Error((await response.json()).message || 'ไม่สามารถอัปเดต PDPA ได้');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการอัปเดต PDPA');
      }
    };
    
    const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();
      setSubmitting(true);
      setError('');
      try {
        const response = await fetch('/api/student/profile', { 
          method: 'POST', 
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData) 
        });
        if (!response.ok) throw new Error((await response.json()).message || 'ไม่สามารถอัปเดตข้อมูลได้');
        const updatedProfile: StudentProfileWithUser = await response.json();
        setProfile(updatedProfile);
        setFormData({ // Also update formData to be in sync
          // ข้อมูลส่วนตัว        
          firstName: updatedProfile.firstName,
          lastName: updatedProfile.lastName,        
          dateofbirth: updatedProfile.dateofbirth,
          // ข้อมูลที่อยู่
          postalCode: updatedProfile.postalCode,
          district: updatedProfile.district,
          amphoe: updatedProfile.amphoe,
          province: updatedProfile.province,
          // ข้อมูลติดต่อ
          phone1: updatedProfile.phone1,
          phone2: updatedProfile.phone2,
          // ข้อมูลโรงเรียน
          school: updatedProfile.school,
          schoolProvince: updatedProfile.schoolProvince,
          // โครงการที่สนใจ
          program1: updatedProfile.program1,
          program2: updatedProfile.program2,
          // ข้อมูลผู้ปกครอง
          fatherPhone: updatedProfile.fatherPhone,
          fatherWorkPhone: updatedProfile.fatherWorkPhone,
          motherPhone: updatedProfile.motherPhone,
          motherWorkPhone: updatedProfile.motherWorkPhone,
          guardianPhone: updatedProfile.guardianPhone,
          // ผลการเรียน
          gpaxScore: updatedProfile.gpaxScore,
          mathScore: updatedProfile.mathScore,
          scienceScore: updatedProfile.scienceScore,
          englishScore: updatedProfile.englishScore,
          // อื่นๆ
          pdpaAccepted: updatedProfile.pdpaAccepted,
          // ข้อมูลการชำระเงิน
          paymentMethod: updatedProfile.paymentMethod,
          paymentStatus: updatedProfile.paymentStatus,
          // ข้อมูลจาก User model
          email: updatedProfile.user.email,
          nationalId: updatedProfile.user.nationalId,
          // --- Map extra fields ---
          titleEnglish: (updatedProfile as any).titleEnglish,
          firstNameEnglish: (updatedProfile as any).firstNameEnglish,
          lastNameEnglish: (updatedProfile as any).lastNameEnglish,
          ethnicity: (updatedProfile as any).ethnicity,
          village: (updatedProfile as any).village,
          moo: (updatedProfile as any).moo,
          soi: (updatedProfile as any).soi,
          parentStatus: (updatedProfile as any).parentStatus,
          fatherTitle: (updatedProfile as any).fatherTitle,
          fatherLastName: (updatedProfile as any).fatherLastName,
          fatherAge: (updatedProfile as any).fatherAge,
          fatherEducation: (updatedProfile as any).fatherEducation,
          fatherIncome: (updatedProfile as any).fatherIncome,
          fatherEmail: (updatedProfile as any).fatherEmail,
          motherTitle: (updatedProfile as any).motherTitle,
          motherLastName: (updatedProfile as any).motherLastName,
          motherAge: (updatedProfile as any).motherAge,
          motherEducation: (updatedProfile as any).motherEducation,
          motherIncome: (updatedProfile as any).motherIncome,
          motherEmail: (updatedProfile as any).motherEmail,
          guardianName: (updatedProfile as any).guardianName,
          guardianRelation: (updatedProfile as any).guardianRelation,
        });
        setIsEditing(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด');
      } finally {
        setSubmitting(false);
      }
    };
    
    if (status === 'loading' || loadingProfile) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
          <div className="text-center">
            <Loader2 className="inline-block animate-spin h-12 w-12 text-blue-600" />
            <p className="mt-4 text-blue-700 font-semibold">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      );
    }

    if (error && !isEditing) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle size={24} className="text-red-600" />
              <h2 className="text-xl font-bold text-red-600">เกิดข้อผิดพลาด</h2>
            </div>
            <p className="text-gray-700 mb-6">{error}</p>
            <button
              onClick={() => router.push('/student/dashboard')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors"
            >
              กลับไปที่แดชบอร์ด
            </button>
          </div>
        </div>
      );
    }
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-indigo-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl shadow-xl p-8 text-white">
              <div className="flex items-center gap-3 mb-2">
                <User size={32} />
                <h1 className="text-3xl md:text-4xl font-bold">ข้อมูลส่วนตัวของคุณ</h1>
              </div>
              <p className="text-blue-100">จัดการและอัปเดตข้อมูลส่วนตัวของคุณ</p>
            </div>
          </div>
          
          {/* Error Message */}
          {error && isEditing && (
            <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}
          
          {isEditing ? (
            // Edit Form
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">แก้ไขข้อมูลส่วนตัว</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Read-only fields */}
                  <div>
                    <label htmlFor="nationalId" className="block text-sm font-semibold text-gray-700 mb-2">
                      เลขประจำตัวประชาชน
                    </label>
                    <input
                      type="text"
                      id="nationalId"
                      value={formData.nationalId}
                      disabled
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      อีเมล
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      disabled
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    />
                  </div>
                  
                  {/* Editable fields */}
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-semibold text-gray-700 mb-2">
                      ชื่อ
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                      placeholder="กรอกชื่อ"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-gray-700 mb-2">
                      นามสกุล
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                      placeholder="กรอกนามสกุล"
                    />
                  </div>

                  <div>
                    <label htmlFor="district" className="block text-sm font-semibold text-gray-700 mb-2">
                      ตำบล/แขวง
                    </label>
                    <input
                      type="text"
                      id="district"
                      name="district"
                      value={formData.district ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="amphoe" className="block text-sm font-semibold text-gray-700 mb-2">
                      อำเภอ/เขต
                    </label>
                    <input
                      type="text"
                      id="amphoe"
                      name="amphoe"
                      value={formData.amphoe ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="province" className="block text-sm font-semibold text-gray-700 mb-2">
                      จังหวัด
                    </label>
                    <input
                      type="text"
                      id="province"
                      name="province"
                      value={formData.province || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="postalCode" className="block text-sm font-semibold text-gray-700 mb-2">
                      รหัสไปรษณีย์
                    </label>
                    <input
                      type="text"
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone1" className="block text-sm font-semibold text-gray-700 mb-2">
                      หมายเลขโทรศัพท์ 1
                    </label>
                    <input
                      type="text"
                      id="phone1"
                      name="phone1"
                      value={formData.phone1 ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone2" className="block text-sm font-semibold text-gray-700 mb-2">
                      หมายเลขโทรศัพท์ 2
                    </label>
                    <input
                      type="text"
                      id="phone2"
                      name="phone2"
                      value={formData.phone2 ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2 border-b pb-2">ข้อมูลเพิ่มเติม</h3>
                  </div>

                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2 border-b pb-2">ที่อยู่ (เพิ่มเติม)</h3>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label htmlFor="school" className="block text-sm font-semibold text-gray-700 mb-2">
                      โรงเรียน
                    </label>
                    <input
                      type="text"
                      id="school"
                      name="school"
                      value={formData.school || ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                      placeholder="กรอกโรงเรียน"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="schoolProvince" className="block text-sm font-semibold text-gray-700 mb-2">
                      จังหวัดโรงเรียน
                    </label>
                    <input
                      type="text"
                      id="schoolProvince"
                      name="schoolProvince"
                      value={formData.schoolProvince ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="gpaxScore" className="block text-sm font-semibold text-gray-700 mb-2">
                      GPAX
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="gpaxScore"
                      name="gpaxScore"
                      value={formData.gpaxScore ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="mathScore" className="block text-sm font-semibold text-gray-700 mb-2">
                      คะแนนคณิตศาสตร์
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="mathScore"
                      name="mathScore"
                      value={formData.mathScore ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="scienceScore" className="block text-sm font-semibold text-gray-700 mb-2">
                      คะแนนวิทยาศาสตร์
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="scienceScore"
                      name="scienceScore"
                      value={formData.scienceScore ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label htmlFor="englishScore" className="block text-sm font-semibold text-gray-700 mb-2">
                      คะแนนภาษาอังกฤษ
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      id="englishScore"
                      name="englishScore"
                      value={formData.englishScore ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2 border-b pb-2">โครงการที่สนใจ</h3>
                  </div>

                  <div>
                    <label htmlFor="program1" className="block text-sm font-semibold text-gray-700 mb-2">
                      โครงการ วมว อันดับ 1
                    </label>
                    <input
                      type="text"
                      id="program1"
                      name="program1"
                      value={formData.program1 ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="program2" className="block text-sm font-semibold text-gray-700 mb-2">
                      โครงการ วมว อันดับ 2
                    </label>
                    <input
                      type="text"
                      id="program2"
                      name="program2"
                      value={formData.program2 ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-800 mt-4 mb-2 border-b pb-2">ข้อมูลผู้ปกครอง</h3>
                  </div>

                  <div>
                    <label htmlFor="fatherPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                      เบอร์มือถือบิดา
                    </label>
                    <input
                      type="text"
                      id="fatherPhone"
                      name="fatherPhone"
                      value={formData.fatherPhone ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="fatherWorkPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                      เบอร์ที่ทำงานบิดา
                    </label>
                    <input
                      type="text"
                      id="fatherWorkPhone"
                      name="fatherWorkPhone"
                      value={formData.fatherWorkPhone ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="motherPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                      เบอร์มือถือมารดา
                    </label>
                    <input
                      type="text"
                      id="motherPhone"
                      name="motherPhone"
                      value={formData.motherPhone ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="motherWorkPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                      เบอร์ที่ทำงานมารดา
                    </label>
                    <input
                      type="text"
                      id="motherWorkPhone"
                      name="motherWorkPhone"
                      value={formData.motherWorkPhone ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="guardianPhone" className="block text-sm font-semibold text-gray-700 mb-2">
                      เบอร์มือถือผู้ปกครอง
                    </label>
                    <input
                      type="text"
                      id="guardianPhone"
                      name="guardianPhone"
                      value={formData.guardianPhone ?? ''}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-gray-900"
                    />
                  </div>
                </div>
                
                {/* PDPA Checkbox */}
                <div className="pt-4 border-t-2 border-gray-200">
                  <div className="flex items-start">
                    <div className="flex items-center h-5">
                      <input
                        id="pdpaAccepted"
                        name="pdpaAccepted"
                        type="checkbox"
                        checked={formData.pdpaAccepted}
                        onChange={handlePdpaChange}
                        className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded"
                      />
                    </div>
                    <div className="ml-3 text-sm">
                      <label htmlFor="pdpaAccepted" className="font-medium text-gray-700">
                        การยินยอมให้ใช้ข้อมูลส่วนบุคคล (PDPA)
                      </label>
                      <p className="text-gray-500">ข้าพเจ้ายินยอมให้โรงเรียนเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลของข้าพเจ้าเพื่อวัตถุประสงค์ในการรับสมัคร</p>
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t-2 border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-400 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors"
                  >
                    <X size={18} />
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                  >
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    {submitting ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                  </button>
                </div>
              </form>
            </div>
          ) : profile ? (
            // View Profile
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">ข้อมูลส่วนตัว</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* User & Personal Information */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เลขประจำตัวประชาชน</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.user.nationalId}</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">อีเมล</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.user.email}</p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">ชื่อ</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.firstName || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">นามสกุล</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.lastName || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
                
                {/* Personal & Address Information */}
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">จังหวัด</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.province || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">รหัสไปรษณีย์</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.postalCode || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
              </div>

              {/* Additional Personal Info */}
            

              {/* School & Contact Information */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">ข้อมูลการติดต่อและโรงเรียน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">หมายเลขโทรศัพท์ 1</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.phone1 || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">หมายเลขโทรศัพท์ 2</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.phone2 || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">โรงเรียน</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.school || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">จังหวัดโรงเรียน</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.schoolProvince || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
              </div>
              
              {/* Parent & Program Information */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">ข้อมูลผู้ปกครองและโครงการ</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เบอร์มือถือบิดา</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.fatherPhone || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เบอร์ที่ทำงานบิดา</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.fatherWorkPhone || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เบอร์มือถือมารดา</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.motherPhone || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เบอร์ที่ทำงานมารดา</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.motherWorkPhone || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">เบอร์มือถือผู้ปกครอง</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.guardianPhone || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">โครงการ วมว อันดับ 1</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.program1 || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">โครงการ วมว อันดับ 2</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.program2 || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">ข้อมูลการชำระเงิน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">วิธีการชำระเงิน</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.paymentMethod || 'ไม่มีข้อมูล'}</p>
                  </div>
                  <div className="bg-gray-100 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">สถานะการชำระเงิน</p>
                    <p className="text-lg font-semibold text-gray-900">{profile.paymentStatus || 'ไม่มีข้อมูล'}</p>
                  </div>
                </div>
              </div>

              {/* Academic Scores */}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-gray-800 mb-4">ผลการศึกษา</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg text-center">
                    <p className="text-sm text-gray-600 mb-2">GPAX</p>
                    <p className="text-3xl font-bold text-green-600">{profile.gpaxScore?.toFixed(2) ?? 'N/A'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-lg text-center">
                    <p className="text-sm text-gray-600 mb-2">คณิตศาสตร์</p>
                    <p className="text-3xl font-bold text-yellow-600">{profile.mathScore?.toFixed(2) ?? 'N/A'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg text-center">
                    <p className="text-sm text-gray-600 mb-2">วิทยาศาสตร์</p>
                    <p className="text-3xl font-bold text-orange-600">{profile.scienceScore?.toFixed(2) ?? 'N/A'}</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg text-center">
                    <p className="text-sm text-gray-600 mb-2">ภาษาอังกฤษ</p>
                    <p className="text-3xl font-bold text-red-600">{profile.englishScore?.toFixed(2) ?? 'N/A'}</p>
                  </div>
                </div>
              </div>
              
              {/* PDPA Status */}
              <div className="mb-8">
                <div className={`p-4 rounded-lg flex items-center gap-3 ${profile.pdpaAccepted ? 'bg-green-50 border-l-4 border-green-500' : 'bg-yellow-50 border-l-4 border-yellow-500'}`}>
                  {profile.pdpaAccepted ? (
                    <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle size={20} className="text-yellow-600 flex-shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold text-gray-800">ยอมรับ PDPA</p>
                    <p className={profile.pdpaAccepted ? 'text-green-700' : 'text-yellow-700'}>
                      {profile.pdpaAccepted ? 'ยอมรับแล้ว' : 'ยังไม่ยอมรับ'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Edit Button */}
              <div className="flex justify-center pt-4 border-t-2 border-gray-200">
                <button
                  onClick={handleEdit}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
                >
                  <Edit2 size={18} />
                  แก้ไขข้อมูล
                </button>
              </div>
            </div>
          ) : ( // Case where profile is null and not loading (new user form)
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <AlertCircle size={48} className="text-yellow-500 mx-auto mb-4" />
              <p className="text-lg text-gray-700 mb-4">ไม่มีข้อมูลส่วนตัว</p>
              <p className="text-gray-600 mb-6">กรุณาอัปเดตข้อมูลของคุณเพื่อให้สมบูรณ์</p>
              <button
                onClick={handleEdit}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                <Edit2 size={18} />
                เพิ่มข้อมูล
              </button>
            </div>
          )}
          
          {/* Back Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => router.push('/student/dashboard')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
            >
              <ArrowLeft size={20} />
              กลับไปที่แดชบอร์ด
            </button>
          </div>
        </div>
      </div>
    );
  }
