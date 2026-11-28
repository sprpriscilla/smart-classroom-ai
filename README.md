# Smart Classroom AI

Build a fully functional, interactive, AI-powered educational website called:

SMART CLASSROOM – AI-POWERED PERSONALISED LEARNING PLATFORM

TAGLINE: Every Student Learns Differently. Every Assignment Should Too.

1. PROJECT PURPOSE

Create an AI-powered smart classroom platform that analyses individual student academic performance, identifies learning gaps and automatically generates personalised learning assignments.

The platform should demonstrate how AI can help teachers provide individual attention to students instead of giving the entire class identical assignments.

This is an educational prototype for a demonstration project. Use sample student data from an uploaded Google Sheet containing 10 student records. Do not assume this is a live institutional system.

2. WEBSITE DESIGN

Create a modern, professional and attractive educational technology website.

Design requirements:

Clean and intuitive dashboard.

Professional blue, white and light teal colour combination.

Modern typography.

Simple navigation.

Responsive design for desktop and mobile.

Interactive cards, tables, buttons and charts.

Easy-to-understand interface for teachers.

Website title: SMART CLASSROOM AI.

Create the following navigation sections:

Home

Student Dashboard

Learning Gap Analysis

Assignment Generator

Teacher Approval

Student Submissions

Performance Analytics

3. HOME PAGE

Display:

SMART CLASSROOM AI

"Transforming Traditional Classrooms into Personalised Learning Environments."

Provide a short explanation of the platform and its objectives.

Display four key statistics:

Total Students: 10

Personalised Assignments Generated

Assignments Awaiting Approval

Assignments Completed

Add two primary buttons:

Teacher Dashboard

View Student Performance

4. STUDENT DASHBOARD

Import and display the 10 student records from the uploaded Google Sheet.

Display a student table containing:

Student ID

Student Name

Class

Subject

Previous Marks

Areas of Difficulty

Learning Level

Assignment Status

Allow the teacher to select any student and view their academic profile.

Provide individual student profile pages.

5. AI LEARNING GAP ANALYSIS

Develop an AI-powered feature that analyses each student's academic information.

Analyse:

Previous examination marks.

Topic-wise performance.

Areas where the student is struggling.

Teacher observations.

Learning preferences.

Relevant non-sensitive educational circumstances.

Identify specific learning gaps.

Classify students into:

BEGINNER SUPPORT – Requires foundational explanations and practice.

INTERMEDIATE SUPPORT – Understands concepts but needs additional practice.

ADVANCED LEARNING – Demonstrates good understanding and requires challenging activities.

Display the identified learning gaps and explain why additional support is recommended.

Do not use sensitive personal information such as religion, caste, medical information or family income.

Do not make assumptions about students based on their backgrounds.

6. AI PERSONALIZED ASSIGNMENT GENERATOR

This is the most important feature of the website.

Add a button called:

GENERATE PERSONALIZED ASSIGNMENT.

When the teacher selects a student, the AI should analyse that student's academic profile and generate an individualised assignment.

Each assignment must contain:

Student name and ID.

Subject.

Identified learning gap.

Learning objective.

Short explanation of the concept.

Three to five customised questions.

Appropriate difficulty level.

Practical application questions.

Expected completion time.

The assignment should be different for each student depending on their learning requirements.

For example:

Student A: Struggling with basic algebra. Generate foundational questions.

Student B: Understands algebra but struggles with word problems. Generate application-based questions.

Student C: Performs well in algebra. Generate advanced problem-solving questions.

Provide an option to regenerate or edit assignments.

Save generated assignments in the assignment database.

7. TEACHER APPROVAL MODULE

Every AI-generated assignment must first go through teacher approval.

Display the generated assignment with three buttons:

APPROVE

EDIT

REJECT

Only after the teacher clicks APPROVE should the assignment be eligible for distribution.

Display assignment status:

PENDING APPROVAL
APPROVED
SENT TO STUDENT
SUBMITTED
EVALUATED

Maintain a record of the teacher's approval.

Never automatically distribute an assignment without teacher approval.

8. STUDENT ASSIGNMENT PORTAL

Create a student-facing section.

Students should be able to:

View their assigned personalised activities.

Read assignment instructions.

Enter their answers in a text submission box.

Upload their completed assignment.

Submit their work.

View teacher feedback.

For demonstration purposes, allow students to access their profiles using their student ID.

Do not display other students' academic information.

9. TEACHER EVALUATION MODULE

Create a section where teachers can view submitted assignments.

Allow teachers to:

Open student submissions.

Enter marks.

Provide feedback.

Identify concepts requiring further improvement.

Mark assignments as evaluated.

After evaluation, allow AI to analyse the teacher's feedback and recommend the next learning activity.

The AI may suggest the next assignment, but the teacher must retain control over evaluation and approval.

10. PERFORMANCE ANALYTICS

Create a visual analytics dashboard with:

Student-wise academic performance.

Topic-wise learning gaps.

Number of personalised assignments generated.

Assignment approval rate.

Assignment completion rate.

Students requiring additional support.

Improvement in performance where evaluation data is available.

Use bar charts, pie charts and progress indicators.

Do not fabricate academic improvement data. Clearly distinguish sample data from actual results.

11. AUTOMATION WORKFLOW

Demonstrate the following complete process:

STEP 1: Import student information from Google Sheets.

STEP 2: AI analyses individual student performance.

STEP 3: AI identifies learning gaps.

STEP 4: AI generates personalised assignments.

STEP 5: Teacher reviews and approves assignments.

STEP 6: Approved assignments become available to students through the student portal.

STEP 7: Students submit completed assignments.

STEP 8: Teachers evaluate submissions and provide feedback.

STEP 9: AI uses teacher feedback to recommend the next learning activity.

STEP 10: The cycle repeats to support continuous learning.

12. DEMONSTRATION REQUIREMENTS

This is a fellowship project prototype, not a commercial application.

Use the 10 sample student records provided through the uploaded Google Sheet.

Ensure the website has working interactive features rather than static screenshots.

All buttons should perform their intended actions.

Student selection should dynamically display the selected student's academic information.

Assignment generation should produce different assignments based on individual student records.

Teacher approval should update assignment status.

Student submissions should be stored and visible in the teacher dashboard.

Teacher evaluation should update the student's assignment record.

If external integrations are unavailable, implement a functional local demonstration using sample data and clearly indicate which features are simulated.

Do not display fake successful Google Sheets, Telegram or WhatsApp integrations.

13. TECHNOLOGY AND DATA REQUIREMENTS

Use a suitable modern web technology stack.

Create structured data storage for:

Student records.

Learning gap analysis.

Generated assignments.

Teacher approvals.

Student submissions.

Teacher evaluations.

Keep the architecture modular so that Google Sheets, AI services and Telegram Bot integration can be connected later.

Include appropriate error handling and validation.

Ensure that the prototype can be demonstrated without requiring real student information.

14. PROJECT IDENTITY AND FOOTER

Display:

SMART CLASSROOM AI

AI-Driven Adaptive Learning and Teacher Support System.

Developed as an AI for Education prototype under the AICW LinkedIn Fellowship.

Aligned with United Nations Sustainable Development Goal 4 – Quality Education.

Footer statement:

"Technology does not replace teachers. It empowers teachers to understand and support every learner."

FINAL INSTRUCTION

Build the complete interactive website, not merely a landing page or a visual mock-up.

Prioritise the end-to-end demonstration of student analysis, personalised assignment generation, teacher approval, student submission and teacher evaluation.

Make the website visually impressive, easy to navigate and suitable for a formal fellowship project presentation.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/88975b72-a706-58d3-9960-12e0a3b4b6b7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
