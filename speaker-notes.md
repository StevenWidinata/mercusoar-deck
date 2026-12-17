# Mercusoar: speaker notes, STACK 2026 Final Day

About 30 to 40 seconds per slide, roughly 9 minutes for slides 1 to 15. Every number below is on its slide with its source. If a judge asks for detail, the appendix page is named in brackets.

## Cover
Good morning. We're team jonathanfurry from BINUS University, and this is Mercusoar: a way to ask for help in a computer lab without raising your hand.

## 1. Team and case
We are four BINUS students. The problem comes from our own lab sessions. Steven built the hub and its security, Jonathan the app and its screens, Elxinvy ran the research and design, and Moses runs testing and the trial. We chose Case 1, Smarter Campus and Learning. For us, a smarter campus means a stuck student gets help the moment they need it. Version 1 targets one lab of 40 PCs with two assistants.

## 2. Problem
A lab session today has one way to ask: raise your hand in front of the class. Many students don't, so they fall behind. The two assistants walk PC to PC before they even see the problem. They can't tell who asked first, and they answer the same question again and again. What's missing is a private way to ask and a fair way to answer.

## 3. Evidence
We watched lab classes at BINUS University. About three in four stuck students stayed silent. Our survey of 250 Computer Science students points the same way: 69% have been stuck without knowing how to solve it, and 64% sometimes choose not to ask. The observation is small, so treat it as preliminary. [A1, A10]

## 4. Users
Two people are in the room. Nadia is a student who doesn't want to look slow. Bima is an assistant who wants to be fair and keep the class on time. Both are composites of our survey, interviews and observation; the names are invented and the portraits are AI-generated. A third person decides: lab management. They need it to run on the PCs they already have, with no server, no fee and no student IDs.

## 5. Solution
The raised hand becomes a private Flare. Nadia sends one from her own PC, after a short question. She sees her place in line and can cancel. Bima sees it light up on the Lab Chart and says "I'll take it", so the other assistant never walks to the same student. He helps at the PC, explains at the front, or, new since the semifinal, views her screen with Beam after she allows it.

## 6. Four rules
Help buttons exist in classroom tools. What none of the tools we compared combines are these four rules. Private: students see only their own Flare. Fair: oldest first, and only the assistant who took it can close it. Consent first: no screen is shown until the student presses Allow. Local only: no server, no internet. The rules live in the hub's code, so a lab can't switch them off. [A3]

## 7. Demo
Now the live demo. Watch three things: classmates see nothing, every Flare has a timer and is served in order, and no screen opens until the student says yes. Every picture on this slide, Beam included, is a screenshot of v0.3.0; the code on the shared screen is a sample task we set up for the screenshot. The other Flares in the demo come from simulated students.
(Run the demo. Fallback if anything fails: the clickable prototype from the QR code.)

## 8. Architecture
There's no server and no internet. The hub runs inside the front assistant's app on PC 1. Student PCs find it on the lab network and send Flares to it. The hub writes every change to the Logbook, a single SQLite file. The back assistant logs in with SPAKE2, so the passcode never crosses the network. Only PC 1 listens, so students need no firewall change.

## 9. Security
For each threat there's a defence in the hub and a test that proves it, named on the slide. A classmate can't see who asked. Five wrong passcodes lock a PC out. Everything runs over TLS 1.3. A fake hub is refused. Each row is backed by a named test (A6).

## 10. Tests
There are 95 automated tests, and all pass. At the semifinal there were 31. One of the new ones runs Beam over a simulated slow network and checks that the picture never falls behind. Three of them attack the network on purpose. One records all traffic and finds no passcode or question in it, and two put a fake hub in the middle and it's refused. We also ran the main flows by hand on team laptops with simulated students. [A6]

## 11. Trial
Tests prove the code. The mini-lab trial, 12 to 15 December, tests behaviour: 6 to 10 volunteers do the same task set twice, once raising hands and once with Mercusoar, in swapped order. We measure who asks, how long they wait, and how often the same explanation is repeated. The animation is a scripted session, not trial data: the same eight students get stuck on both sides. With a raised hand, one in four raise it, the ratio we observed, and the rest stay silent. With Mercusoar every one of them is in a fair queue with a timer. (If the trial results are in, give them after the animation. If not, say they're still pending.)

## 12. Impact
Students ask without the spotlight: 76% say asking from their PC would help. Assistants see every request before walking over. Assistants we interviewed both get called for questions they just answered. Coordinators get a Logbook of which tasks caused trouble, as a CSV today.

## 13. Progress
Since the semifinal we shipped four features. The big one is Beam: an assistant can see a stuck student's screen, but only after the student presses Allow, and can click or type only after a second Allow. The Logbook saves every Flare on the hub PC and exports it as a spreadsheet. The connection between PCs is now encrypted, and a fake hub on the network gets refused. And there's a Windows installer that works without admin rights. All the code is public on GitHub.

## 14. Next
Beam control behind a second Allow shipped in v0.4.0. Version 0.5.0 keeps the picture live on a slow network, and locks the assistant's keyboard to the student's PC until they tap Alt. By Final Day: a session summary, and fixes from the trial. After the competition: one lab, then one pilot session, then every BINUS lab. A lab needs nothing new: its own 40 PCs, no server, no accounts and no licence. What we haven't proven yet: that more students actually ask, that it holds up with 40 PCs on lab Wi-Fi, and that it fits labs beyond the classes we observed.

## 15. Closing
A smarter campus is every stuck student getting help when they need it. The QR codes open the prototype, the installer, the code and our website. Thank you, we're ready for your questions.

## Likely questions
- **Why not just use NetSupport or LanSchool?** They're licensed supervision suites, they can open any screen without consent, and none of them documents a queue the student can see. [A3]
- **Is the survey biased by the scale change?** Round 2 dropped the neutral option, so part of the jump comes from the scale. Round 1 alone is the stricter reading. [A1]
- **What if the lab firewall blocks it?** Only PC 1 listens, and the hub address can be typed by hand. [A4]
- **What isn't solved yet?** A PC without the hub fingerprint in its config can still be fooled by an active attacker, and the installer isn't code-signed, so SmartScreen warns on first run. [A4]
- **What data do you keep?** PC number, the question, an optional task number, and timestamps. No names or IDs, and Beam frames are never stored. [A5]
- **Did you use AI?** Yes, for code. The team chose the idea, made the design decisions, and reviewed and tested all the code. [A11]
- **"About 3 in 4" of how many?** The 60 is all students in the two classes we observed. The proposal doesn't record how many of them got stuck, so the share is approximate. (Team: bring the real count from Elxinvy's observation notes. If it exists, give it here.)
