import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { HelpCircle, BookOpen, Gamepad2, Trophy, User, Globe, Wifi, MessageCircle } from 'lucide-react';

const HelpCenter = () => {
  const faqCategories = [
    {
      icon: BookOpen,
      title: 'Getting Started',
      faqs: [
        {
          question: 'How do I create an account?',
          answer: 'Click the "Sign Up" button on the homepage, enter your email and create a password. You can start learning immediately after signing up!'
        },
        {
          question: 'Is VidyaQuest free to use?',
          answer: 'Yes! VidyaQuest is completely free for all students. Our platform is supported by the Government of Odisha to ensure quality education reaches every student.'
        },
        {
          question: 'What subjects are available?',
          answer: 'We offer Mathematics, Science, English, Social Science, Computer Science, Hindi, Telugu, Arts, and Physical Education for grades 6-12.'
        }
      ]
    },
    {
      icon: Gamepad2,
      title: 'Quizzes & Learning',
      faqs: [
        {
          question: 'How do quizzes work?',
          answer: 'Each quiz contains multiple-choice questions. Answer correctly to earn XP and climb the leaderboard. You can retake quizzes to improve your score!'
        },
        {
          question: 'What is XP and how do I earn it?',
          answer: 'XP (Experience Points) is earned by completing quizzes correctly. The more questions you answer right, the more XP you earn. XP helps you level up and unlock badges!'
        },
        {
          question: 'Can I see explanations for answers?',
          answer: 'Yes! After answering each question, you can see a detailed explanation of the correct answer to help you learn from your mistakes.'
        }
      ]
    },
    {
      icon: Trophy,
      title: 'Rewards & Badges',
      faqs: [
        {
          question: 'How do I earn badges?',
          answer: 'Badges are awarded for achievements like completing your first quiz, maintaining a learning streak, reaching XP milestones, and more.'
        },
        {
          question: 'What is the leaderboard?',
          answer: 'The leaderboard shows top performers based on total XP earned. Compete with other students to reach the top and showcase your learning achievements!'
        },
        {
          question: 'What are streaks?',
          answer: 'Streaks track consecutive days of learning. Maintain your streak by completing at least one quiz every day to earn bonus XP and special badges!'
        }
      ]
    },
    {
      icon: Globe,
      title: 'Languages',
      faqs: [
        {
          question: 'What languages is the platform available in?',
          answer: 'VidyaQuest is available in English, Hindi, and Telugu. You can switch languages anytime using the language selector in the navigation bar.'
        },
        {
          question: 'Are quiz questions available in regional languages?',
          answer: 'Yes! Most quizzes have questions translated into Hindi and Telugu to ensure students can learn in their preferred language.'
        }
      ]
    },
    {
      icon: Wifi,
      title: 'Offline Access',
      faqs: [
        {
          question: 'Can I use VidyaQuest offline?',
          answer: 'Yes! VidyaQuest is designed to work offline. Once you load the app, you can continue learning even without an internet connection. Your progress will sync when you reconnect.'
        },
        {
          question: 'How do I enable offline mode?',
          answer: 'Offline mode is automatic. Just visit the platform while online, and it will cache content for offline use. You can also install it as an app on your device.'
        }
      ]
    },
    {
      icon: User,
      title: 'Account & Profile',
      faqs: [
        {
          question: 'How do I update my profile?',
          answer: 'Go to your Profile page by clicking on your avatar. You can update your name, school, grade, and preferred language from there.'
        },
        {
          question: 'I forgot my password. What should I do?',
          answer: 'On the Sign In page, click "Forgot Password" to receive a password reset link via email. Follow the instructions to create a new password.'
        },
        {
          question: 'How do I track my progress?',
          answer: 'Your Profile page shows your total XP, current level, badges earned, and quiz history. You can track your learning journey there!'
        }
      ]
    },
    {
      icon: MessageCircle,
      title: 'AI Tutor',
      faqs: [
        {
          question: 'What is the AI Tutor?',
          answer: 'The AI Tutor is your virtual learning assistant. You can ask questions about any subject, get help with concepts, or request practice problems anytime!'
        },
        {
          question: 'Is the AI Tutor available in my language?',
          answer: 'Yes! The AI Tutor can understand and respond in English, Hindi, and Telugu. Just type your question in your preferred language.'
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="container mx-auto text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <HelpCircle className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Help Center
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Find answers to commonly asked questions about VidyaQuest
          </p>
        </div>
      </section>

      {/* FAQ Sections */}
      <section className="py-8 pb-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="space-y-8">
            {faqCategories.map((category, catIndex) => (
              <div 
                key={catIndex}
                className="bg-card rounded-2xl p-6 md:p-8 shadow-lg border border-border"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <category.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    {category.title}
                  </h2>
                </div>
                
                <Accordion type="single" collapsible className="w-full">
                  {category.faqs.map((faq, faqIndex) => (
                    <AccordionItem key={faqIndex} value={`item-${catIndex}-${faqIndex}`}>
                      <AccordionTrigger className="text-left font-medium">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>

          {/* Still Need Help */}
          <div className="mt-12 bg-primary/5 rounded-2xl p-8 text-center border border-primary/20">
            <h3 className="font-display text-2xl font-bold text-foreground mb-3">
              Still Have Questions?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Can't find what you're looking for? Our support team is here to help you.
            </p>
            <Button asChild>
              <Link to="/contact">Contact Support</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HelpCenter;
