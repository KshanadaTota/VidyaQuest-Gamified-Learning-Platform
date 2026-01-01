import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'hi' | 'te';

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
    te: string;
  };
}

const translations: Translations = {
  // Navigation
  home: { en: 'Home', hi: 'होम', te: 'హోమ్' },
  subjects: { en: 'Subjects', hi: 'विषय', te: 'విషయాలు' },
  games: { en: 'Games', hi: 'खेल', te: 'ఆటలు' },
  leaderboard: { en: 'Leaderboard', hi: 'लीडरबोर्ड', te: 'లీడర్‌బోర్డ్' },
  signIn: { en: 'Sign In', hi: 'साइन इन', te: 'సైన్ ఇన్' },
  signUp: { en: 'Sign Up', hi: 'साइन अप', te: 'సైన్ అప్' },
  profile: { en: 'Profile', hi: 'प्रोफ़ाइल', te: 'ప్రొఫైల్' },
  
  // Hero Section
  heroTitle: { 
    en: 'Learn, Play & Grow!', 
    hi: 'सीखो, खेलो और बढ़ो!', 
    te: 'నేర్చుకో, ఆడు & ఎదుగు!' 
  },
  heroSubtitle: { 
    en: 'Making STEM education fun and accessible for rural students', 
    hi: 'ग्रामीण छात्रों के लिए STEM शिक्षा को मजेदार और सुलभ बनाना', 
    te: 'గ్రామీణ విద్యార్థులకు STEM విద్యను సరదాగా మరియు అందుబాటులో ఉంచడం' 
  },
  startLearning: { en: 'Start Learning', hi: 'सीखना शुरू करें', te: 'నేర్చుకోవడం ప్రారంభించండి' },
  watchDemo: { en: 'Watch Demo', hi: 'डेमो देखें', te: 'డెమో చూడండి' },
  
  // Features
  featuresTitle: { en: 'Why Choose Us?', hi: 'हमें क्यों चुनें?', te: 'మమ్మల్ని ఎందుకు ఎంచుకోవాలి?' },
  offlineAccess: { en: 'Works Offline', hi: 'ऑफ़लाइन काम करता है', te: 'ఆఫ్‌లైన్‌లో పనిచేస్తుంది' },
  offlineDesc: { 
    en: 'Learn without internet - download lessons and study anywhere', 
    hi: 'इंटरनेट के बिना सीखें - पाठ डाउनलोड करें और कहीं भी पढ़ें', 
    te: 'ఇంటర్నెట్ లేకుండా నేర్చుకోండి - పాఠాలు డౌన్‌లోడ్ చేసి ఎక్కడైనా చదవండి' 
  },
  gamifiedLearning: { en: 'Fun Games & Quizzes', hi: 'मजेदार खेल और क्विज़', te: 'సరదా ఆటలు & క్విజ్‌లు' },
  gamifiedDesc: { 
    en: 'Earn XP, badges and compete with friends while learning', 
    hi: 'सीखते समय XP, बैज अर्जित करें और दोस्तों के साथ प्रतिस्पर्धा करें', 
    te: 'నేర్చుకునేటప్పుడు XP, బ్యాడ్జ్‌లు సంపాదించండి మరియు స్నేహితులతో పోటీ పడండి' 
  },
  multiLanguage: { en: 'Multiple Languages', hi: 'कई भाषाएं', te: 'బహుళ భాషలు' },
  multiLanguageDesc: { 
    en: 'Learn in English, Hindi, Telugu and more regional languages', 
    hi: 'अंग्रेजी, हिंदी, तेलुगु और अन्य क्षेत्रीय भाषाओं में सीखें', 
    te: 'ఇంగ్లీష్, హిందీ, తెలుగు మరియు మరిన్ని ప్రాంతీయ భాషల్లో నేర్చుకోండి' 
  },
  aiTutor: { en: 'AI Tutor', hi: 'AI ट्यूटर', te: 'AI ట్యూటర్' },
  aiTutorDesc: { 
    en: 'Get instant help from our smart chatbot anytime', 
    hi: 'कभी भी हमारे स्मार्ट चैटबॉट से तुरंत मदद लें', 
    te: 'ఎప్పుడైనా మా స్మార్ట్ చాట్‌బాట్ నుండి తక్షణ సహాయం పొందండి' 
  },
  
  // Subjects
  subjectsTitle: { en: 'Explore Subjects', hi: 'विषयों का अन्वेषण करें', te: 'విషయాలను అన్వేషించండి' },
  mathematics: { en: 'Mathematics', hi: 'गणित', te: 'గణితం' },
  science: { en: 'Science', hi: 'विज्ञान', te: 'సైన్స్' },
  technology: { en: 'Technology', hi: 'प्रौद्योगिकी', te: 'టెక్నాలజీ' },
  engineering: { en: 'Engineering', hi: 'इंजीनियरिंग', te: 'ఇంజనీరింగ్' },
  social: { en: 'Social Studies', hi: 'सामाजिक अध्ययन', te: 'సామాజిక శాస్త్రం' },
  english: { en: 'English', hi: 'अंग्रेज़ी', te: 'ఆంగ్లం' },
  hindi: { en: 'Hindi', hi: 'हिंदी', te: 'హిందీ' },
  arts: { en: 'Arts', hi: 'कला', te: 'కళలు' },
  physicalEducation: { en: 'Physical Education', hi: 'शारीरिक शिक्षा', te: 'శారీరక విద్య' },
  
  // Stats
  studentsLearning: { en: 'Students Learning', hi: 'छात्र सीख रहे हैं', te: 'విద్యార్థులు నేర్చుకుంటున్నారు' },
  lessonsCompleted: { en: 'Lessons Completed', hi: 'पाठ पूरे हुए', te: 'పాఠాలు పూర్తయ్యాయి' },
  hoursOfContent: { en: 'Hours of Content', hi: 'सामग्री के घंटे', te: 'కంటెంట్ గంటలు' },
  
  // CTA
  ctaTitle: { en: 'Ready to Start Your Learning Journey?', hi: 'अपनी सीखने की यात्रा शुरू करने के लिए तैयार हैं?', te: 'మీ అభ్యాస ప్రయాణం ప్రారంభించడానికి సిద్ధంగా ఉన్నారా?' },
  ctaSubtitle: { en: 'Join thousands of students already learning with us!', hi: 'हमारे साथ पहले से सीख रहे हजारों छात्रों से जुड़ें!', te: 'మాతో ఇప్పటికే నేర్చుకుంటున్న వేలాది విద్యార్థులతో చేరండి!' },
  joinNow: { en: 'Join Now - Free!', hi: 'अभी जुड़ें - मुफ्त!', te: 'ఇప్పుడే చేరండి - ఉచితం!' },
  
  // Footer
  aboutUs: { en: 'About Us', hi: 'हमारे बारे में', te: 'మా గురించి' },
  contactUs: { en: 'Contact Us', hi: 'संपर्क करें', te: 'మమ్మల్ని సంప్రదించండి' },
  privacyPolicy: { en: 'Privacy Policy', hi: 'गोपनीयता नीति', te: 'గోప్యతా విధానం' },
  termsOfService: { en: 'Terms of Service', hi: 'सेवा की शर्तें', te: 'సేవా నిబంధనలు' },
  copyright: { en: '© 2025 VidyaQuest. All rights reserved.', hi: '© 2025 विद्याक्वेस्ट। सर्वाधिकार सुरक्षित।', te: '© 2025 విద్యాక్వెస్ట్. అన్ని హక్కులు రిజర్వ్ చేయబడ్డాయి.' },
  
  // Chatbot
  chatbotTitle: { en: 'AI Study Buddy', hi: 'AI अध्ययन साथी', te: 'AI స్టడీ బడ్డీ' },
  chatbotPlaceholder: { en: 'Ask me anything...', hi: 'मुझसे कुछ भी पूछो...', te: 'నన్ను ఏదైనా అడగండి...' },
  chatbotWelcome: { en: 'Hi! I\'m your AI tutor. How can I help you learn today?', hi: 'नमस्ते! मैं आपका AI ट्यूटर हूं। आज मैं आपको सीखने में कैसे मदद कर सकता हूं?', te: 'హాయ్! నేను మీ AI ట్యూటర్‌ని. ఈ రోజు నేను మీకు ఎలా నేర్చుకోవడంలో సహాయపడగలను?' },
  
  // Auth
  email: { en: 'Email', hi: 'ईमेल', te: 'ఇమెయిల్' },
  password: { en: 'Password', hi: 'पासवर्ड', te: 'పాస్‌వర్డ్' },
  confirmPassword: { en: 'Confirm Password', hi: 'पासवर्ड की पुष्टि करें', te: 'పాస్‌వర్డ్ నిర్ధారించండి' },
  fullName: { en: 'Full Name', hi: 'पूरा नाम', te: 'పూర్తి పేరు' },
  grade: { en: 'Grade', hi: 'कक्षा', te: 'తరగతి' },
  forgotPassword: { en: 'Forgot Password?', hi: 'पासवर्ड भूल गए?', te: 'పాస్‌వర్డ్ మర్చిపోయారా?' },
  noAccount: { en: "Don't have an account?", hi: 'खाता नहीं है?', te: 'ఖాతా లేదా?' },
  hasAccount: { en: 'Already have an account?', hi: 'पहले से खाता है?', te: 'ఇప్పటికే ఖాతా ఉందా?' },
  createAccount: { en: 'Create Account', hi: 'खाता बनाएं', te: 'ఖాతా సృష్టించండి' },
  welcomeBack: { en: 'Welcome Back!', hi: 'वापस स्वागत है!', te: 'తిరిగి స్వాగతం!' },
  signInSubtitle: { en: 'Sign in to continue your learning adventure', hi: 'अपनी सीखने की यात्रा जारी रखने के लिए साइन इन करें', te: 'మీ అభ్యాస సాహసాన్ని కొనసాగించడానికి సైన్ ఇన్ చేయండి' },
  signUpSubtitle: { en: 'Start your learning journey today!', hi: 'आज ही अपनी सीखने की यात्रा शुरू करें!', te: 'ఈ రోజే మీ అభ్యాస ప్రయాణం ప్రారంభించండి!' },
  
  // Levels
  level: { en: 'Level', hi: 'स्तर', te: 'స్థాయి' },
  xp: { en: 'XP', hi: 'XP', te: 'XP' },
  badges: { en: 'Badges', hi: 'बैज', te: 'బ్యాడ్జ్‌లు' },
  streak: { en: 'Day Streak', hi: 'दिन की स्ट्रीक', te: 'డే స్ట్రీక్' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  languageNames: { [key in Language]: string };
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const languageNames = {
    en: 'English',
    hi: 'हिंदी',
    te: 'తెలుగు',
  };

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][language];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, languageNames }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
