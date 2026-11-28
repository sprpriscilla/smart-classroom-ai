
CREATE TABLE public.students (
  id text PRIMARY KEY,
  name text NOT NULL,
  class text NOT NULL,
  subject text NOT NULL,
  previous_marks int NOT NULL,
  topic_scores jsonb NOT NULL DEFAULT '{}',
  difficulty_areas text NOT NULL DEFAULT '',
  teacher_observations text NOT NULL DEFAULT '',
  learning_preference text NOT NULL DEFAULT '',
  learning_level text NOT NULL DEFAULT 'Not analysed',
  source text NOT NULL DEFAULT 'sample',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.gap_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  level text NOT NULL,
  gaps jsonb NOT NULL DEFAULT '[]',
  strengths jsonb NOT NULL DEFAULT '[]',
  reasoning text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  subject text NOT NULL,
  title text NOT NULL,
  learning_gap text NOT NULL,
  objective text NOT NULL,
  explanation text NOT NULL,
  questions jsonb NOT NULL DEFAULT '[]',
  practical_questions jsonb NOT NULL DEFAULT '[]',
  difficulty text NOT NULL,
  expected_minutes int NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'PENDING APPROVAL',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  action text NOT NULL,
  teacher_name text NOT NULL DEFAULT 'Class Teacher',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  student_id text NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  answer_text text NOT NULL DEFAULT '',
  file_path text,
  file_name text,
  submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  student_id text NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  marks int NOT NULL,
  max_marks int NOT NULL DEFAULT 10,
  feedback text NOT NULL,
  improvement_areas text NOT NULL DEFAULT '',
  ai_recommendation jsonb,
  evaluated_at timestamptz NOT NULL DEFAULT now()
);

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['students','gap_analyses','assignments','approvals','submissions','evaluations'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO anon, authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "demo open access" ON public.%I FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

INSERT INTO public.students (id,name,class,subject,previous_marks,topic_scores,difficulty_areas,teacher_observations,learning_preference) VALUES
('STU001','Aarav Sharma','Grade 8','Mathematics',38,'{"Basic Algebra":30,"Linear Equations":35,"Word Problems":40,"Geometry":48}','Basic algebra, solving for x','Confuses variables with constants; needs step-by-step guidance','Visual examples'),
('STU002','Diya Patel','Grade 8','Mathematics',64,'{"Basic Algebra":78,"Linear Equations":70,"Word Problems":45,"Geometry":66}','Algebra word problems','Solves equations well but struggles to translate text into equations','Real-life examples'),
('STU003','Rohan Iyer','Grade 8','Mathematics',91,'{"Basic Algebra":95,"Linear Equations":92,"Word Problems":88,"Geometry":90}','None significant','Finishes early; ready for challenge problems','Problem-solving challenges'),
('STU004','Ananya Reddy','Grade 8','Science',52,'{"Photosynthesis":45,"Cell Structure":60,"Food Chains":58,"Plant Nutrition":44}','Photosynthesis process','Memorises terms but cannot explain the process','Diagrams and flowcharts'),
('STU005','Kabir Singh','Grade 8','Science',73,'{"Photosynthesis":80,"Cell Structure":68,"Food Chains":76,"Plant Nutrition":70}','Cell organelle functions','Good understanding; mixes up organelle roles','Hands-on activities'),
('STU006','Meera Nair','Grade 8','English',47,'{"Grammar":40,"Reading Comprehension":55,"Vocabulary":50,"Essay Writing":42}','Tenses and sentence structure','Hesitant writer; improving reading','Short guided exercises'),
('STU007','Arjun Mehta','Grade 8','English',82,'{"Grammar":85,"Reading Comprehension":88,"Vocabulary":80,"Essay Writing":75}','Essay organisation','Strong reader; essays lack clear structure','Peer discussion'),
('STU008','Ishita Gupta','Grade 8','Mathematics',58,'{"Basic Algebra":62,"Linear Equations":55,"Word Problems":60,"Fractions":48}','Fractions and linear equations','Careless errors in multi-step problems','Worked examples'),
('STU009','Vihaan Joshi','Grade 8','Science',88,'{"Photosynthesis":90,"Cell Structure":86,"Food Chains":92,"Plant Nutrition":84}','None significant','Curious; asks extension questions','Research projects'),
('STU010','Sara Thomas','Grade 8','Mathematics',44,'{"Basic Algebra":50,"Linear Equations":38,"Word Problems":35,"Geometry":52}','Linear equations and word problems','Loses confidence quickly; benefits from encouragement','Practice with hints');
