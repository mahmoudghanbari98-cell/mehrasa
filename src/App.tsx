import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Toaster, toast } from "sonner";
import AdminDashboard from "./AdminDashboard";

const questions = [
  {
    id: 1,
    question: "سن فرزند شما در چه بازه‌ای قرار دارد؟",
    options: [
      "زیر 3 سال",
      "3 تا 7 سال", 
      "8 تا 12 سال"
    ]
  },
  {
    id: 2,
    question: "مشکل اصلی که نیاز به مشاوره دارید چیست؟",
    options: [
      "مشکلات رفتاری کودک",
      "اضطراب و استرس والدینی",
      "ارتباط والد و فرزند"
    ]
  },
  {
    id: 3,
    question: "چقدر وقت در روز با فرزندتان می‌گذرانید؟",
    options: [
      "کمتر از 2 ساعت",
      "2 تا 5 ساعت",
      "بیشتر از 5 ساعت"
    ]
  },
  {
    id: 4,
    question: "آیا قبلاً مشاوره روانشناسی دریافت کرده‌اید؟",
    options: [
      "هیچ‌وقت",
      "یک بار",
      "چندین بار"
    ]
  }
];

// Logo Component
const Logo = () => (
  <div className="flex items-center justify-center">
    <div className="relative">
      <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center transform -rotate-3">
          <svg className="w-8 h-8 text-orange-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21C3 22.11 3.89 23 5 23H19C20.11 23 21 22.11 21 21V9M19 9H14V4H19V9ZM12 19C10.34 19 9 17.66 9 16S10.34 13 12 13 15 14.34 15 16 13.66 19 12 19ZM12 15C11.45 15 11 15.45 11 16S11.45 17 12 17 13 16.55 13 16 12.55 15 12 15Z"/>
          </svg>
        </div>
      </div>
      <div className="absolute -top-1 -right-1 w-4 h-4 bg-pink-400 rounded-full"></div>
      <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-blue-400 rounded-full"></div>
    </div>
    <div className="mr-4">
      <h1 className="text-2xl font-bold text-gray-800">مهرآسا</h1>
      <p className="text-sm text-orange-600">مرکز مشاوره مادر و کودک</p>
    </div>
  </div>
);

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Array<{question: string, answer: string}>>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showQuestions, setShowQuestions] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  const submitRequest = useMutation(api.consultation.submitConsultationRequest);
  const stats = useQuery(api.consultation.getRequestStats);

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, {
      question: questions[currentStep].question,
      answer: answer
    }];
    setAnswers(newAnswers);

    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleSubmitPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      toast.error("لطفاً شماره موبایل خود را وارد کنید");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitRequest({
        phoneNumber: phoneNumber,
        answers: answers
      });
      toast.success("درخواست شما با موفقیت ثبت شد! به زودی با شما تماس خواهیم گرفت.");
      setCurrentStep(0);
      setAnswers([]);
      setPhoneNumber("");
      setIsCompleted(false);
      setShowQuestions(false);
    } catch (error) {
      toast.error("خطا در ثبت درخواست. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const progressPercentage = ((currentStep + 1) / questions.length) * 100;

  // Admin Dashboard View
  if (showAdmin) {
    return (
      <div>
        <div className="fixed top-4 left-4 z-50">
          <button
            onClick={() => setShowAdmin(false)}
            className="bg-white shadow-lg px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 transition-colors"
          >
            ← بازگشت به سایت
          </button>
        </div>
        <AdminDashboard />
        <Toaster position="top-center" />
      </div>
    );
  }

  if (!showQuestions && !isCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-pink-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Logo />
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-2 text-orange-600">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.62,10.79C8.06,13.62 10.38,15.94 13.21,17.38L15.41,15.18C15.69,14.9 16.08,14.82 16.43,14.93C17.55,15.3 18.75,15.5 20,15.5A1,1 0 0,1 21,16.5V20A1,1 0 0,1 20,21A17,17 0 0,1 3,4A1,1 0 0,1 4,3H7.5A1,1 0 0,1 8.5,4C8.5,5.25 8.7,6.45 9.07,7.57C9.18,7.92 9.1,8.31 8.82,8.59L6.62,10.79Z"/>
                  </svg>
                  <span className="font-medium">۰۲۱-۱۲۳۴۵۶۷۸</span>
                </div>
                <button 
                  onClick={() => setShowAdmin(true)}
                  className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
                >
                  پنل مدیریت
                </button>
                <button className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-full font-medium transition-all duration-300 transform hover:scale-105">
                  تماس با ما
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-pink-500/10"></div>
          <div className="container mx-auto px-4 py-20">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              {/* Hero Content */}
              <div className="text-center lg:text-right space-y-8">
                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-6xl font-bold text-gray-800 leading-tight">
                    <span className="text-orange-500">مشاوره تخصصی</span>
                    <br />
                    مادر و کودک
                  </h1>
                  <p className="text-xl text-gray-600 leading-relaxed max-w-2xl">
                    با کمک روانشناسان مجرب، رابطه‌ای عمیق‌تر و سالم‌تر با فرزندتان برقرار کنید و مشکلات رفتاری را حل کنید.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button 
                    onClick={() => setShowQuestions(true)}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                  >
                    شروع ارزیابی رایگان
                  </button>
                  <button className="border-2 border-orange-500 text-orange-600 hover:bg-orange-50 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300">
                    مشاهده خدمات
                  </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-8 pt-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-500">{stats?.total || 0}+</div>
                    <div className="text-gray-600">خانواده موفق</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-500">۱۵+</div>
                    <div className="text-gray-600">سال تجربه</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-500">۹۸%</div>
                    <div className="text-gray-600">رضایت مندی</div>
                  </div>
                </div>
              </div>

              {/* Hero Image */}
              <div className="relative">
                <div className="relative z-10">
                  <div className="bg-gradient-to-br from-orange-100 to-pink-100 rounded-3xl p-8 shadow-2xl">
                    <div className="bg-white rounded-2xl p-6 shadow-lg">
                      {/* Mother and Child Illustration */}
                      <div className="w-full h-80 bg-gradient-to-br from-orange-200 to-pink-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                        <svg className="w-48 h-48 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12,2A3,3 0 0,1 15,5A3,3 0 0,1 12,8A3,3 0 0,1 9,5A3,3 0 0,1 12,2M12,9C14.67,9 20,10.34 20,13V20H4V13C4,10.34 9.33,9 12,9M12,10.9C9.03,10.9 5.9,12.36 5.9,13V18.1H18.1V13C18.1,12.36 14.97,10.9 12,10.9Z"/>
                        </svg>
                        <div className="absolute top-4 right-4 w-16 h-16 bg-pink-300 rounded-full opacity-60"></div>
                        <div className="absolute bottom-6 left-6 w-12 h-12 bg-orange-300 rounded-full opacity-60"></div>
                        <div className="absolute top-1/2 left-8 w-8 h-8 bg-yellow-300 rounded-full opacity-60"></div>
                      </div>
                      
                      <div className="mt-6 text-center">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">رابطه سالم مادر و کودک</h3>
                        <p className="text-gray-600">با مشاوره تخصصی به آرامش برسید</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-orange-200 rounded-full opacity-60 animate-pulse"></div>
                <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-pink-200 rounded-full opacity-60 animate-pulse delay-1000"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Dashboard Preview */}
        {stats && (
          <section className="py-12 bg-white/50">
            <div className="container mx-auto px-4">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">آمار مرکز مشاوره</h2>
                <p className="text-gray-600">عملکرد ما در خدمت به خانواده‌ها</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
                <div className="bg-white p-6 rounded-2xl shadow-lg text-center">
                  <div className="text-2xl font-bold text-orange-500 mb-2">{stats.total}</div>
                  <div className="text-gray-600 text-sm">کل درخواست‌ها</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-lg text-center">
                  <div className="text-2xl font-bold text-blue-500 mb-2">{stats.thisWeek}</div>
                  <div className="text-gray-600 text-sm">این هفته</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-lg text-center">
                  <div className="text-2xl font-bold text-green-500 mb-2">{stats.completed}</div>
                  <div className="text-gray-600 text-sm">تکمیل شده</div>
                </div>
                <div className="bg-white p-6 rounded-2xl shadow-lg text-center">
                  <div className="text-2xl font-bold text-yellow-500 mb-2">{stats.pending}</div>
                  <div className="text-gray-600 text-sm">در انتظار</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Features Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-800 mb-4">چرا مهرآسا؟</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                ما با روش‌های علمی و تجربه‌ای غنی، بهترین خدمات مشاوره را ارائه می‌دهیم
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="group text-center p-8 bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">متخصصان مجرب</h3>
                <p className="text-gray-600 leading-relaxed">روانشناسان کودک با مدرک دکتری و سال‌ها تجربه عملی در زمینه مشاوره خانواده</p>
              </div>

              <div className="group text-center p-8 bg-gradient-to-br from-pink-50 to-pink-100 rounded-3xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">پاسخگویی سریع</h3>
                <p className="text-gray-600 leading-relaxed">تماس و برقراری جلسه در کمتر از 24 ساعت با امکان مشاوره حضوری و آنلاین</p>
              </div>

              <div className="group text-center p-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">ضمانت نتیجه</h3>
                <p className="text-gray-600 leading-relaxed">جلسه اول کاملاً رایگان و ضمانت بهبود رابطه شما با فرزندتان</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-orange-500 to-pink-500">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-3xl mx-auto text-white">
              <h2 className="text-4xl font-bold mb-6">آماده برای شروع هستید؟</h2>
              <p className="text-xl mb-8 opacity-90">
                فقط 4 سوال ساده پاسخ دهید تا بتوانیم بهترین راهکار را برای شما پیشنهاد دهیم
              </p>
              <button 
                onClick={() => setShowQuestions(true)}
                className="bg-white text-orange-600 hover:bg-gray-100 px-10 py-4 rounded-2xl font-bold text-xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
              >
                شروع ارزیابی رایگان
              </button>
            </div>
          </div>
        </section>

        <Toaster position="top-center" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <Logo />
            <button 
              onClick={() => {
                setShowQuestions(false);
                setCurrentStep(0);
                setAnswers([]);
                setIsCompleted(false);
              }}
              className="text-orange-600 hover:text-orange-800 font-medium transition-colors duration-300"
            >
              ← بازگشت به صفحه اصلی
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {!isCompleted ? (
            <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-bold text-orange-600">
                    مرحله {currentStep + 1} از {questions.length}
                  </span>
                  <span className="text-lg font-bold text-orange-600">
                    {Math.round(progressPercentage)}%
                  </span>
                </div>
                <div className="w-full bg-orange-100 rounded-full h-4 shadow-inner">
                  <div 
                    className="bg-gradient-to-r from-orange-400 to-orange-500 h-4 rounded-full transition-all duration-700 ease-out shadow-lg"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Question */}
              <div className="text-center mb-10">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl font-bold text-white">{currentStep + 1}</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6 leading-relaxed">
                  {questions[currentStep].question}
                </h2>
              </div>

              {/* Options */}
              <div className="space-y-4">
                {questions[currentStep].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(option)}
                    className="w-full p-6 text-right bg-gradient-to-r from-orange-50 to-pink-50 hover:from-orange-100 hover:to-pink-100 border-2 border-orange-200 hover:border-orange-400 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 bg-gradient-to-br from-orange-200 to-orange-300 group-hover:from-orange-400 group-hover:to-orange-500 rounded-xl flex items-center justify-center transition-all duration-300">
                        <span className="text-orange-700 group-hover:text-white font-bold text-lg">
                          {index + 1}
                        </span>
                      </div>
                      <span className="text-lg font-medium text-gray-700 group-hover:text-gray-900">
                        {option}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Back Button */}
              {currentStep > 0 && (
                <div className="mt-8 text-center">
                  <button
                    onClick={() => {
                      setCurrentStep(currentStep - 1);
                      setAnswers(answers.slice(0, -1));
                    }}
                    className="text-orange-600 hover:text-orange-800 font-medium transition-colors duration-300 flex items-center justify-center mx-auto"
                  >
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    بازگشت به سوال قبل
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Phone Number Form */
            <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12">
              <div className="text-center mb-8">
                <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  عالی! ارزیابی شما تکمیل شد
                </h2>
                <p className="text-lg text-gray-600 mb-8">
                  برای دریافت مشاوره رایگان و تحلیل نتایج، شماره موبایل خود را وارد کنید
                </p>
              </div>

              <form onSubmit={handleSubmitPhone} className="space-y-6">
                <div>
                  <label className="block text-right text-gray-700 font-bold mb-4 text-lg">
                    شماره موبایل
                  </label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="09123456789"
                    className="w-full p-5 text-center border-2 border-orange-200 rounded-2xl focus:border-orange-500 focus:outline-none transition-all duration-300 text-lg font-medium shadow-sm hover:shadow-md"
                    dir="ltr"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-5 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white ml-2"></div>
                      در حال ثبت درخواست...
                    </div>
                  ) : (
                    "دریافت مشاوره رایگان"
                  )}
                </button>
              </form>

              <div className="mt-8 p-6 bg-gradient-to-r from-orange-50 to-pink-50 rounded-2xl border border-orange-200">
                <div className="flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-orange-500 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="font-bold text-orange-800">حریم خصوصی محفوظ</span>
                </div>
                <p className="text-sm text-orange-700 text-center leading-relaxed">
                  اطلاعات شما کاملاً محرمانه بوده و تنها برای ارائه بهترین خدمات مشاوره استفاده می‌شود.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <Toaster position="top-center" />
    </div>
  );
}
