# Mercusoar: speaker notes, STACK 2026 Final Day

About 30 to 40 seconds per slide, roughly 9 minutes for slides 1 to 15. Every number below is on its slide with its source. If a judge asks for detail, the appendix page is named in brackets.

## Cover
Good morning. We're team jonathanfurry from BINUS University, and this is Mercusoar: a way to ask for help in a computer lab without raising your hand.

## 1. Team and case
We are four BINUS students. The problem comes from our own lab sessions. Steven built the hub and its security, Jonathan the app and its screens, Elxinvy ran the research and design, and Moses runs testing and the trial. We chose Case 1, Smarter Campus and Learning. For us, a smarter campus means a stuck student gets help the moment they need it. Version 1 targets one lab of 40 PCs with two assistants.

## 2. Problem
A lab session today has one way to ask: raise your hand in front of the class. Many students don't, so they fall behind. The two assistants walk PC to PC before they even see the problem. They can't tell who asked first, and they answer the same question again and again. What's missing is a private way to ask and a fair way to answer.

## 3. Evidence
We watched two classes, LA08 and LB08. About three in four stuck students stayed silent. Our survey of 250 Computer Science students points the same way: 69% have been stuck without knowing how to solve it, and 64% sometimes choose not to ask. The observation covers only two classes, so treat it as preliminary. [A1, A10]

## 4. Users
Two people are in the room. Nadia is a student who doesn't want to look slow. Bima is an assistant who wants to be fair and keep the class on time. Both are composites of our survey, interviews and observation. A third person decides: lab management. They need it to run on the PCs they already have, with no server, no fee and no student IDs.

## 5. Solution
The raised hand becomes a private Flare. Nadia sends one from her own PC, with an optional question. She sees her place in line and can cancel. Bima sees it light up on the Lab Chart and says "I'll take it", so the other assistant never walks to the same student. He helps at the PC, explains at the front, or, new since the semifinal, views her screen with Beam after she allows it.

## 6. Four rules
Help buttons exist in classroom tools. What none of the tools we compared combines are these four rules. Private: students see only their own Flare. Fair: oldest first, and only the assistant who took it can close it. Consent first: no screen is shown until the student presses Allow. Local only: no server, no internet. The rules live in the hub's code, so a lab can't switch them off. [A3]

## 7. Demo
Now the live demo. Watch three things: classmates see nothing, every Flare has a timer and is served in order, and no screen opens until the student says yes. The pictures for steps 5 and 6 are labelled "Design mockup" because we don't have screenshots of the built Beam screens yet, but Beam itself ships in v0.3.0 and the demo shows the real thing. The other Flares in the demo come from simulated students.
(Run the demo. Fallback if anything fails: the clickable prototype from the QR code.)

## 8. Architecture
There's no server and no internet. The hub runs inside the front assistant's app on PC 1. Student PCs find it on the lab network and send Flares to it. The hub writes every change to the Logbook, a single SQLite file. The back assistant logs in with SPAKE2, so the passcode never crosses the network. Only PC 1 listens, so students need no firewall change.

## 9. Security
For each threat there's a defence in the hub and a test that proves it, named on the slide. A classmate can't see who asked. Five wrong passcodes lock a PC out. Everything runs over TLS 1.3. A fake hub is refused. We also list what isn't solved yet: a PC without the hub fingerprint in its config can still be fooled, and the installer isn't code-signed.

## 10. Tests
There are 72 automated tests, and all pass. At the semifinal there were 31. Three of them attack the network on purpose. One records all traffic and finds no passcode or question in it, and two put a fake hub in the middle and it's refused. We also ran the main flows by hand on team laptops with simulated students. [A6]

## 11. Trial
Tests prove the code. The mini-lab trial, 12 to 15 December, tests behaviour: 6 to 10 volunteers do the same task set twice, once raising hands and once with Mercusoar, in swapped order. We measure who asks, how long they wait, and how often the same explanation is repeated. (Read the results here. If they're still pending, say so: the panels stay empty until then.)

## 12. Impact
Students ask without the spotlight: 76% say asking from their PC would help. Assistants see every request before walking over. Coordinators get a Logbook of which tasks caused trouble. A lab needs nothing new: its own 40 PCs, no server, no accounts and no licence. The path is one lab, then one pilot session, then every BINUS lab.

## 13. Progress
Since the semifinal we shipped four features: Windows installers built by GitHub Actions, encrypted connections that refuse fake hubs, the Logbook, and Beam. That's 60 commits, four merged pull requests and three releases, all public on GitHub at the QR code.

## 14. Next
By Final Day: Beam control behind a second Allow, a session summary, and fixes from the trial. After the competition: room layouts for every lab, automatic reconnect, a signed installer and a real pilot. What we haven't proven yet: that more students actually ask, that it holds up with 40 PCs on lab Wi-Fi, and that it fits labs beyond the two classes we observed.

## 15. Closing
A smarter campus is every stuck student getting help when they need it. The QR codes open the prototype, the installer, the code and our website. Thank you, we're ready for your questions.

## Likely questions
- **Why not just use NetSupport or LanSchool?** They're licensed supervision suites, they can open any screen without consent, and none of them documents a queue the student can see. [A3]
- **Is the survey biased by the scale change?** Round 2 dropped the neutral option, so part of the jump comes from the scale. Round 1 alone is the stricter reading. [A1]
- **What if the lab firewall blocks it?** Only PC 1 listens, and the hub address can be typed by hand. [A4]
- **What data do you keep?** PC number, optional task and question, and timestamps. No names or IDs, and Beam frames are never stored. [A5]
- **Did you use AI?** Yes, for code. The team chose the idea, made the design decisions, and reviewed and tested all the code. [A11]
- **"About 3 in 4" of how many?** The 60 is all students in LA08 and LB08. The proposal doesn't record how many of them got stuck, so the share is approximate. (Team: bring the real count from Elxinvy's observation notes. If it exists, give it here.)
- **Why were all four PRs merged and released on 11 Dec?** Work ran from 16 Nov on (see the commit chart). Each feature was built and tested on its own branch, then merged and released once its tests passed. (Team: confirm this matches how you actually worked before saying it.)
