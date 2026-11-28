# Revised migration for review

**What changes**
- The 10 students from your Excel file are **added or updated by Student ID** — nothing is deleted, so any linked analyses, assignments or submissions stay intact.
- The open "anyone can access" demo rules are removed. Visitors who are not signed in can see **nothing**.
- Two roles: **teacher** and **student**, kept in a separate roles table (never on the profile).
- **Teachers** can view and manage all students, analyses, assignments, approvals, submissions and evaluations.
- **Students** (an account linked to one Student ID) can only see their own record, only assignments a teacher has **approved/sent** (never pending or rejected ones), submit work for their own assignments, and read their own evaluations.
- The submissions file bucket stays **private**. Files are stored in a folder named after the Student ID: students can upload/read only their own folder; teachers can read all.

```sql
-- 1. Roles
CREATE TYPE public.app_role AS ENUM ('teacher', 'student');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- 2. Link a student account to a Student ID
ALTER TABLE public.students ADD COLUMN user_id uuid UNIQUE;

CREATE OR REPLACE FUNCTION public.my_student_id()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.students WHERE user_id = auth.uid()
$$;

-- 3. Load / update the 10 Excel records (no deletes)
INSERT INTO public.students (id,name,class,subject,previous_marks,topic_scores,difficulty_areas,teacher_observations,learning_preference,source) VALUES
('STU001','Student 001','Grade 10','Mathematics',68,'{"Midterm":68,"Quiz 3":72,"Unit Test":65}','Quadratic equations, Trigonometry ratios','Needs more practice with word problems; improved after visual aids','Visual + step-by-step examples, short practice sets','spreadsheet'),
('STU002','Student 002','Grade 9','Science',83,'{"Midterm":81,"Lab Report":88,"Unit Test":79}','Chemical reactions, Periodic table trends','Strong in experiments, weaker on theory recall','Hands-on experiments + diagrams, prefers group discussion','spreadsheet'),
('STU003','Student 003','Grade 11','Physics',58,'{"Midterm":54,"Quiz":61,"Unit Test":58}','Newton''s laws applications, Momentum conservation','Struggles with multi-step numerical problems','Worked examples + video explanations, needs extra time','spreadsheet'),
('STU004','Student 004','Grade 10','English',76,'{"Midterm":77,"Essay 1":82,"Grammar Quiz":70}','Essay structure, Literary devices','Good ideas but weak organization; feedback on thesis statements helped','Reading samples + guided writing templates','spreadsheet'),
('STU005','Student 005','Grade 8','Mathematics',62,'{"Midterm":62,"Quiz":55,"Unit Test":68}','Fractions operations, Basic algebra','Improved after concrete manipulatives; still confuses signs','Visual + games, short sessions with immediate feedback','spreadsheet'),
('STU006','Student 006','Grade 12','Chemistry',76,'{"Midterm":73,"Lab":85,"Unit Test":71}','Organic reaction mechanisms, Stoichiometry','Good lab skills, needs more practice on balancing equations','Diagrams + practice problems with solutions','spreadsheet'),
('STU007','Student 007','Grade 9','History',84,'{"Midterm":85,"Project":90,"Quiz":78}','Cause-effect relationships, Timeline analysis','Strong memorization, weaker on analysis questions','Story-based + mind maps, prefers discussion','spreadsheet'),
('STU008','Student 008','Grade 11','Biology',70,'{"Midterm":66,"Lab":74,"Unit Test":69}','Cell division, Genetics (Punnett squares)','Benefits from drawings; still mixes up terms','Visual diagrams + flashcards, spaced repetition','spreadsheet'),
('STU009','Student 009','Grade 10','Mathematics',91,'{"Midterm":91,"Quiz":88,"Unit Test":93}','Coordinate geometry, Linear inequalities','Excellent problem-solving; occasional careless errors','Independent practice + challenge problems','spreadsheet'),
('STU010','Student 010','Grade 8','Science',60,'{"Midterm":59,"Quiz":63,"Unit Test":57}','Forces and motion, Simple machines','Needs concrete examples before abstract concepts','Hands-on demos + videos, frequent short quizzes','spreadsheet')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, class = EXCLUDED.class, subject = EXCLUDED.subject,
  previous_marks = EXCLUDED.previous_marks, topic_scores = EXCLUDED.topic_scores,
  difficulty_areas = EXCLUDED.difficulty_areas, teacher_observations = EXCLUDED.teacher_observations,
  learning_preference = EXCLUDED.learning_preference, source = EXCLUDED.source;

-- 4. Remove open demo access
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['students','gap_analyses','assignments','approvals','submissions','evaluations'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "demo open access" ON public.%I', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
  END LOOP;
END $$;

-- 5. Teachers: full access to everything
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['students','gap_analyses','assignments','approvals','submissions','evaluations'] LOOP
    EXECUTE format('CREATE POLICY "teachers manage" ON public.%I FOR ALL TO authenticated
      USING (public.has_role(auth.uid(), ''teacher'')) WITH CHECK (public.has_role(auth.uid(), ''teacher''))', t);
  END LOOP;
END $$;

-- 6. Students: own data only
CREATE POLICY "student reads own record" ON public.students
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "student reads own released assignments" ON public.assignments
  FOR SELECT TO authenticated
  USING (student_id = public.my_student_id()
         AND status IN ('APPROVED','SENT TO STUDENT','SUBMITTED','EVALUATED'));

CREATE POLICY "student reads own submissions" ON public.submissions
  FOR SELECT TO authenticated USING (student_id = public.my_student_id());

CREATE POLICY "student submits own released work" ON public.submissions
  FOR INSERT TO authenticated
  WITH CHECK (student_id = public.my_student_id() AND EXISTS (
    SELECT 1 FROM public.assignments a WHERE a.id = assignment_id
      AND a.student_id = public.my_student_id()
      AND a.status IN ('APPROVED','SENT TO STUDENT')));

CREATE POLICY "student reads own evaluations" ON public.evaluations
  FOR SELECT TO authenticated USING (student_id = public.my_student_id());

-- When a student submits, mark the assignment SUBMITTED (students cannot edit assignments directly)
CREATE OR REPLACE FUNCTION public.mark_assignment_submitted()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.assignments SET status = 'SUBMITTED', updated_at = now() WHERE id = NEW.assignment_id;
  RETURN NEW;
END $$;
CREATE TRIGGER on_submission_created AFTER INSERT ON public.submissions
  FOR EACH ROW EXECUTE FUNCTION public.mark_assignment_submitted();

-- 7. Private submissions bucket: folder = Student ID
CREATE POLICY "teachers read submission files" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'submissions' AND public.has_role(auth.uid(), 'teacher'));
CREATE POLICY "students upload own files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'submissions' AND (storage.foldername(name))[1] = public.my_student_id());
CREATE POLICY "students read own files" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'submissions' AND (storage.foldername(name))[1] = public.my_student_id());
```

**Note:** The submissions bucket is already private (created that way). AI assignment generation will run on the server for signed-in teachers only.
