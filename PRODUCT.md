# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

College students use Connect Tech to find peers who can guide them through technical skills, and to share their own skills with other students. Administrators manage the skill catalog, assessments, reports, and account status.

## Product Purpose

Connect Tech supports a complete student-to-student guidance loop: discover a peer, request help on a specific topic, complete the interaction, and exchange structured feedback.

## Positioning

Peer guidance is connected to a skill catalog, assessed proficiency, teachability, request state, and participant feedback in one workflow.

## Operating Context

Students browse mentors, compare skills and peer ratings, manage guidance requests, take skill assessments, and maintain their profiles. Administrators manage users, skills, assessments, and moderation reports.

## Capabilities and Constraints

- Student profiles include academic details, skills, proficiency, and whether the student can teach each skill.
- Discovery supports searching and filtering mentors by skill and profile details.
- Guidance requests follow pending, accepted or rejected, and completed states.
- Skill assessments are scored on the server; correct answers are not exposed before submission.
- Feedback covers communication, knowledge, and helpfulness after a completed guidance interaction.
- Admin tools cover account status, reports, the skill catalog, and assessments.
- Real-time chat, push notifications, roadmaps, leaderboards, certificates, and video calls are outside the current product scope.
- Keep the existing Next.js App Router, React, TypeScript, Tailwind CSS, Lucide, API behavior, and authorization rules.

## Evidence on Hand

The repository contains the working application, API routes, database schema, project specification, and demonstration walkthrough. No customer testimonials, adoption metrics, or external verification claims are supplied; do not invent them.

## Product Principles

- Make it easy to find a relevant peer and understand why their skills fit.
- Keep the guidance request and feedback loop clear at every state.
- Represent verification and assessment status accurately.
- Preserve privacy, server-side scoring, and authorization behavior.
- Make core tasks usable on small screens as well as desktop.
