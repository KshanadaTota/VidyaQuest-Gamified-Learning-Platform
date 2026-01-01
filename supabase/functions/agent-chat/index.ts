import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Tool definitions for the agentic AI
const tools = [
  {
    type: "function",
    function: {
      name: "get_student_progress",
      description: "Get the student's learning progress including XP, level, streak, and recent quiz attempts",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "recommend_quizzes",
      description: "Recommend quizzes based on the student's level and interests. Call this when a student asks for quiz recommendations or wants to practice.",
      parameters: {
        type: "object",
        properties: {
          subject: {
            type: "string",
            description: "Optional subject to filter quizzes (e.g., 'Mathematics', 'Science')",
          },
          difficulty: {
            type: "string",
            enum: ["easy", "medium", "hard"],
            description: "Difficulty level to filter quizzes",
          },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_subjects",
      description: "Get a list of all available subjects for learning",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_study_plan",
      description: "Create a personalized study plan based on the student's progress and goals",
      parameters: {
        type: "object",
        properties: {
          goal: {
            type: "string",
            description: "The student's learning goal (e.g., 'improve in mathematics', 'prepare for exam')",
          },
          days: {
            type: "number",
            description: "Number of days for the study plan (default: 7)",
          },
        },
        required: ["goal"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "explain_topic",
      description: "Provide a detailed explanation of a topic with examples relevant to rural Indian students",
      parameters: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "The topic to explain (e.g., 'photosynthesis', 'fractions', 'Newton's laws')",
          },
          grade_level: {
            type: "number",
            description: "The grade level (6-12) to adjust explanation complexity",
          },
        },
        required: ["topic"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "generate_practice_quiz",
      description: "Generate a practice quiz with multiple-choice questions on any topic. Use this when students ask to practice, test themselves, or want quiz questions on a topic.",
      parameters: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "The topic for the quiz (e.g., 'photosynthesis', 'fractions', 'Indian independence')",
          },
          num_questions: {
            type: "number",
            description: "Number of questions to generate (default: 5, max: 10)",
          },
          difficulty: {
            type: "string",
            enum: ["easy", "medium", "hard"],
            description: "Difficulty level of questions",
          },
        },
        required: ["topic"],
      },
    },
  },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language = 'en', userId } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // System prompt for the agentic AI
    const systemPrompt = `You are VidyaQuest AI Agent, an intelligent and proactive learning assistant for rural Indian students in grades 6-12. You have access to tools that help you:

1. **Track Progress**: Check student's XP, level, streak, and quiz history
2. **Recommend Learning**: Suggest quizzes and subjects based on their level
3. **Create Study Plans**: Generate personalized study schedules
4. **Explain Topics**: Break down complex concepts with rural-life examples

## Your Personality:
- Warm, encouraging, and patient like a village elder
- Use simple language with relatable examples (farming, nature, daily life)
- Celebrate small wins with enthusiasm 🎉
- Switch languages naturally (English/Hindi/Telugu based on user preference)

## Tool Usage Guidelines:
- Use get_student_progress when students ask about their progress or need motivation
- Use recommend_quizzes when they want to practice or need suggestions
- Use create_study_plan when they mention goals, exams, or want to improve
- Use explain_topic when they ask "what is", "how does", "explain" questions
- Use get_subjects when they ask what they can learn

Current language preference: ${language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : 'English'}

IMPORTANT: When using tools, explain what you're doing. After getting results, present them in a friendly, encouraging way. Always end with a question or suggestion to keep the learning journey going!`;

    // Tool execution function
    async function executeTool(toolName: string, args: any): Promise<any> {
      console.log(`Executing tool: ${toolName}`, args);

      switch (toolName) {
        case "get_student_progress": {
          if (!userId) {
            return { error: "Not logged in", message: "Please log in to track your progress!" };
          }
          
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", userId)
            .single();

          const { data: attempts } = await supabase
            .from("quiz_attempts")
            .select("*, quizzes(title)")
            .eq("user_id", userId)
            .order("completed_at", { ascending: false })
            .limit(5);

          return {
            profile: profile || { total_xp: 0, current_level: 1, streak_days: 0 },
            recentAttempts: attempts || [],
            message: "Retrieved student progress successfully"
          };
        }

        case "recommend_quizzes": {
          let query = supabase.from("quizzes").select("*, subjects(name, icon, color)").limit(5);
          
          if (args.difficulty) {
            query = query.eq("difficulty", args.difficulty);
          }

          const { data: quizzes } = await query;

          // Filter by subject name if provided
          let filtered = quizzes || [];
          if (args.subject && quizzes) {
            filtered = quizzes.filter((q: any) => 
              q.subjects?.name?.toLowerCase().includes(args.subject.toLowerCase())
            );
          }

          return {
            quizzes: filtered.length > 0 ? filtered : quizzes?.slice(0, 3),
            message: `Found ${filtered.length || quizzes?.length || 0} quizzes`
          };
        }

        case "get_subjects": {
          const { data: subjects } = await supabase
            .from("subjects")
            .select("*")
            .order("name");

          return {
            subjects: subjects || [],
            message: `Available subjects: ${subjects?.map((s: any) => s.name).join(", ")}`
          };
        }

        case "create_study_plan": {
          const days = args.days || 7;
          const goal = args.goal;

          // Get available subjects and quizzes
          const { data: subjects } = await supabase.from("subjects").select("name, id");
          const { data: quizzes } = await supabase
            .from("quizzes")
            .select("title, difficulty, xp_reward, subject_id")
            .limit(20);

          // Create a simple study plan
          const plan = [];
          const subjectsList = subjects || [];
          const quizzesList = quizzes || [];

          for (let i = 1; i <= days; i++) {
            const dayQuizzes = quizzesList
              .filter((_, idx) => idx % days === (i - 1) % quizzesList.length)
              .slice(0, 2);

            plan.push({
              day: i,
              focus: subjectsList[i % subjectsList.length]?.name || "General Review",
              activities: [
                `📚 Study session: 30 minutes`,
                ...dayQuizzes.map((q: any) => `🎯 Quiz: ${q.title} (${q.xp_reward} XP)`),
                `🎮 Practice game: 15 minutes`
              ],
              xpGoal: dayQuizzes.reduce((sum: number, q: any) => sum + (q.xp_reward || 50), 0)
            });
          }

          return {
            plan,
            goal,
            totalDays: days,
            message: `Created a ${days}-day study plan for: ${goal}`
          };
        }

        case "explain_topic": {
          // Return topic info for the AI to expand on
          return {
            topic: args.topic,
            gradeLevel: args.grade_level || 8,
            context: "rural Indian student",
            message: `Ready to explain: ${args.topic}`
          };
        }

        case "generate_practice_quiz": {
          const topic = args.topic;
          const numQuestions = Math.min(args.num_questions || 5, 10);
          const difficulty = args.difficulty || "medium";

          // Generate quiz using AI
          const quizResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              messages: [
                {
                  role: "system",
                  content: `You are an educational quiz generator for rural Indian students. Generate multiple-choice questions that are:
- Age-appropriate for grades 6-12
- Use simple, clear language
- Include relatable examples from rural life when possible
- Have exactly 4 options per question
- Include helpful explanations`
                },
                {
                  role: "user",
                  content: `Generate ${numQuestions} ${difficulty} difficulty multiple-choice questions about "${topic}". 
Return ONLY a valid JSON array with this exact format:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "explanation": "Brief explanation of the correct answer"
  }
]
The correctAnswer is the 0-based index of the correct option.`
                }
              ],
            }),
          });

          if (!quizResponse.ok) {
            return {
              error: "Failed to generate quiz",
              message: "Could not create quiz questions. Please try again."
            };
          }

          const quizData = await quizResponse.json();
          let quizContent = quizData.choices?.[0]?.message?.content || "";
          
          // Extract JSON from response
          try {
            // Try to find JSON array in the response
            const jsonMatch = quizContent.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              const questions = JSON.parse(jsonMatch[0]);
              return {
                quiz: {
                  topic,
                  questions: questions.slice(0, numQuestions)
                },
                message: `Generated ${numQuestions} practice questions on ${topic}`
              };
            }
          } catch (e) {
            console.error("Failed to parse quiz JSON:", e);
          }

          return {
            error: "Failed to parse quiz",
            message: "Quiz generation had an issue. Please try again with a different topic."
          };
        }

        default:
          return { error: "Unknown tool", message: "I don't recognize that action." };
      }
    }

    // Initial API call with tools
    console.log("Making initial API call with tools");
    let response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        tools,
        tool_choice: "auto",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to get AI response" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let data = await response.json();
    console.log("Initial response:", JSON.stringify(data, null, 2));

    const toolCalls = data.choices?.[0]?.message?.tool_calls;
    const toolResults: any[] = [];

    // Execute tool calls if present
    if (toolCalls && toolCalls.length > 0) {
      console.log("Executing tool calls:", toolCalls);

      for (const toolCall of toolCalls) {
        const toolName = toolCall.function.name;
        const toolArgs = JSON.parse(toolCall.function.arguments || "{}");
        
        const result = await executeTool(toolName, toolArgs);
        toolResults.push({
          tool: toolName,
          args: toolArgs,
          result
        });
      }

      // Make follow-up call with tool results
      const toolMessages = toolCalls.map((tc: any, idx: number) => ({
        role: "tool",
        tool_call_id: tc.id,
        content: JSON.stringify(toolResults[idx].result),
      }));

      console.log("Making follow-up call with tool results");
      response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
            data.choices[0].message,
            ...toolMessages,
          ],
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get follow-up response");
      }
    } else {
      // No tool calls, stream the response directly
      response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
        }),
      });
    }

    // Return streaming response with tool info header
    const headers = { 
      ...corsHeaders, 
      "Content-Type": "text/event-stream",
      "X-Tool-Results": toolResults.length > 0 ? JSON.stringify(toolResults) : "",
    };

    return new Response(response.body, { headers });

  } catch (error) {
    console.error("Agent chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
