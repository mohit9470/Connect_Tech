# Connect Tech — Step-by-Step Demonstration Script

This checklist provides a structured 18-step demonstration sequence for presenting **Connect Tech** to evaluators, instructors, or project stakeholders.

---

## 🎬 Demonstration Sequence

### 1. Landing Page & Value Proposition
- [ ] Open `http://localhost:3000/`.
- [ ] Point out the platform hero header, value proposition (*"Learn Skills from Peers. Guide Others to Excel"*), and 4-step mentorship process cards.

### 2. Student Registration & Onboarding
- [ ] Click **Get Started** (`/register`).
- [ ] Register a new student account:
  - Name: `Alex Rivera`
  - Email: `alex@college.edu`
  - Password: `password123`
  - Branch: `Computer Science`
  - Year: `3rd Year`
- [ ] Verify automatic login and redirection to `/dashboard`.

### 3. Profile Setup & Skill Management
- [ ] Navigate to `/settings`.
- [ ] Add a skill from the catalog (e.g. `Python` - `INTERMEDIATE` - `Can Guide: Yes`).
- [ ] Add a second skill (e.g. `Machine Learning` - `BEGINNER` - `Can Guide: No`).
- [ ] Verify skills appear under *Current Added Skills*.

### 4. Real-Time Peer Discovery
- [ ] Click **Discover Peers** (`/discover`).
- [ ] Search for `"Python"` in the search bar.
- [ ] Filter by *Proficiency: EXPERT* or *Available Mentors Only*.
- [ ] Inspect student mentor cards (e.g. `Rahul Sharma` - `5.0 ★`).

### 5. Inspect Public Student Profile
- [ ] Click **View Profile** on Rahul Sharma's card (`/profile/[id]`).
- [ ] Point out verified student badge, star rating average, branch/year details, verified skills, and peer reviews.

### 6. Sending a Guidance Request
- [ ] Click **Send Guidance Request**.
- [ ] Select Skill: `Python (Programming)`.
- [ ] Enter Request Message: `"Hi Rahul! I need help understanding async functions and decorator syntax for my CS project."`
- [ ] Click **Send Request**.
- [ ] Observe confirmation toast and request status.

### 7. Inbound Request Management (Mentor Perspective)
- [ ] Click **Sign Out** and log in as `rahul@college.edu` (`password123`).
- [ ] Navigate to **Guidance Requests** (`/requests`).
- [ ] Select **Received Requests (Inbound)**.
- [ ] Locate Alex Rivera's pending request (`STATUS: PENDING`).
- [ ] Click **Accept**. Observe status update to `ACCEPTED`.

### 8. Guidance Session Completion
- [ ] Click **Mark as Completed** on the accepted request.
- [ ] Observe status transition from `ACCEPTED` → `COMPLETED`.

### 9. Peer Rating & 3D Feedback Submission
- [ ] Log back in as `alex@college.edu` (`password123`).
- [ ] Navigate to `/requests` → **Sent Requests (Outbound)**.
- [ ] Observe that the request is now marked `COMPLETED` with an active **Leave Feedback** button.
- [ ] Click **Leave Feedback**:
  - Communication: `5 / 5`
  - Knowledge & Skill: `5 / 5`
  - Helpfulness & Support: `5 / 5`
  - Comment: `"Rahul explained Python decorators clearly with code examples. Extremely helpful mentor!"`
- [ ] Click **Submit Feedback**. Observe success toast and updated button status (*"Feedback Submitted"*).

### 10. Student Skill Assessment Quiz
- [ ] Navigate to **Skill Assessments** (`/assessments`).
- [ ] Select **Python Programming Fundamentals** quiz. Click **Start Assessment**.
- [ ] Answer the multiple-choice questions.
- [ ] Click **Submit Assessment**.
- [ ] Observe server-calculated score percentage, correct answer count, pass mark requirement, and **PASSED** badge.

### 11. Student User Reporting
- [ ] Visit any student profile (e.g., `/profile/[id]`).
- [ ] Click **Report Student**.
- [ ] Select Reason: `Inappropriate Content` and submit description.
- [ ] Verify report submission feedback.

### 12. Admin Panel & Moderation Dashboard
- [ ] Sign out and log in as Admin (`admin@connecttech.edu` / `password123`).
- [ ] Click **Admin** (`/admin`).
- [ ] Review platform overview statistics (Total Students, Active Guidance Sessions, Skill Catalog Count, Pending Reports).

### 13. User Account Status Moderation
- [ ] Navigate to **User Management** (`/admin/users`).
- [ ] Search for a student account.
- [ ] Click **Suspend**. Verify account status transitions to `SUSPENDED`. Click **Activate** to restore.

### 14. Student Report Ticket Resolution
- [ ] Navigate to **Reports & Moderation** (`/admin/reports`).
- [ ] Locate the submitted student report ticket.
- [ ] Click **Mark Reviewed** and then **Resolve**. Observe status transition to `RESOLVED`.

### 15. Skill Catalog Administration
- [ ] Navigate to **Skill Catalog** (`/admin/skills`).
- [ ] Click **Add New Skill**. Create `Cloud Computing (Infrastructure)`.
- [ ] Edit existing skill details.

### 16. Assessment Quiz Creation & Question Authoring
- [ ] Navigate to **Assessment Quizzes** (`/admin/assessments`).
- [ ] Create a new assessment quiz.
- [ ] Click **Add Question**, specify options A–D, and set the correct answer key.

### 17. Security Verification Demonstration
- [ ] Attempt to access `/admin` while logged in as student `alex@college.edu`. Observe strict **403 Forbidden** server redirect.
- [ ] Inspect browser network tab during quiz attempt to show that `correctAnswer` key is hidden from the client payload.

### 18. Wrap-up
- [ ] Summary of complete end-to-end peer mentorship workflow.
