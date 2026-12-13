---
recording: 'https://youtu.be/tVFE3tj1dfQ'
---

# Podman Community Meeting Notes
## Dec 1, 2026 11:00 a.m. Eastern (UTC-5)

### Attendees
Tom Sweeney, Filip Poboril, Steve Ryan, Alessio Greggi, Ashley Cui, Gerald Seidman, Giuseppe Scrivano, Mario Loriedo, Miloslav Trmac, Nalin Dahyabhai, Paul Holzinger, Simon Brauner

### Meeting Notes
Video [Recording](https://youtu.be/tVFE3tj1dfQ)

Meeting start: 11:02 a.m. EDT (UTC-5)

#### Quick Recap

The Podman Community Meeting on December 1, 2026, focused on project updates and technical demonstrations. Steve Ryan provided a six-month update on the Materia project, a GitOps tool for orchestrating applications via Quadlets. He highlighted new features including automated rollback for failed updates, support for systemd instances, a full Varlink API, improved facts collection, and various quality-of-life improvements. Steve also demonstrated the rollback functionality on a live server, showing how Materia could revert to a previous working revision after a failed update. Filip then demonstrated new support for VLAN sub-interfaces in NetAvark, showing how a parent interface with a VLAN ID could be automatically created when starting a container and removed when stopping it. Tom confirmed that Mario had already presented his demo elsewhere and did not present again. The conversation ended with a reminder of the next community meeting and the ongoing office hour schedule.

#### Next Steps

Steve: Send a pointer to the presentation slides to Tom after the meeting.
Steve: Update the rollback feature so that a plan generation does not save a revision as properly applied.

### Topics

#### Materia Project Six-Month Update - Steve Ryan  ([0:35](https://www.youtube.com/watch?v=tVFE3tj1dfQ&t=35s) in the video)

(Slides)(./Materia-December2026-slides.pdf)

Materia Project Six-Month Update
Steve Ryan provided a six-month update on the Materia project, a GitOps tool for orchestrating applications via Quadlets. He highlighted several major features introduced, including automated rollback for failed updates, systemd instance support, a full Varlink API, and improved fact collection. Looking ahead, Steve mentioned plans to implement root-to-rootless communication and component namespacing, with the goal of releasing an official 1.0 API-stable version in 2027.

##### Materia Rollback Feature Demo - ([10:12](https://www.youtube.com/watch?v=tVFE3tj1dfQ&t=612s) in the video)
Steve demonstrated the new rollback functionality in Materia, showing how it detects and handles failures by rolling back to a previous working state. During the demo, there was an issue where the rollback didn't work as expected due to Steve's setup not having a properly saved working revision, but the system still correctly identified the need for rollback and attempted to revert to the current revision. Steve acknowledged that rollback is still an experimental feature and needs some updates to properly handle the plan saving process.

#### VLAN Sub-interface Demo Presentation - Filip Poboril ([17:54](https://www.youtube.com/watch?v=tVFE3tj1dfQ&t=1074s) in the video)

Filip presented a demo on adding VLAN sub-interface support in Netavark, showing how the system automatically creates subinterfaces when containers are started and removes them when stopped.

#### Open discussion

The next Podman community meeting was scheduled for Tuesday, February 2nd, 2027, with additional office hour meetings held every Monday and Thursday at 10:30 or 11:30 Eastern Standard Time.

### Next Community Meeting: Tuesday, February 2, 2027, 11:00 a.m. EST (UTC-5)

#### Possible Topics:
 1. None Discussed


Meeting finished 11:25 a.m.

The first 11 minutes and 0 seconds of the meeting's recording were cut, so the timestamps in the next two sections are off by that amount compared to the YouTube video.

### Raw Meeting Chat:

```
Materia Slides
https://docs.google.com/presentation/d/1ZJimpzHFcKdaWd-V5l7c5U0WkPIvBmn61I_D3WKqrjw/edit?usp=sharing

Tom Sweeney (Red Hat LLC)
35:59
Folks, please leave the meeting, the recording won't stop until you do. 
```

### Raw Zoom Meet Transcript

```
Hey folks, welcome to the Podman Community Meeting. I put up some slides at the moment, but I'm having a hard time figuring out how to share a window now. Something's changed in Zoom.
Garless, we'll be starting in about 2 minutes.
Here we go.
Welcome, folks, to the Podman Community Meeting. We'll be starting up in just a minute or two here.
Right here… let's see… He is here.
Great.
Right, so I've got, 2 minutes past the meeting… 2 minutes past 11, so I'm gonna start up the meeting here. Folks, welcome to the Podman Community Meeting. It is December 1st, 2026.
Today, we only have a couple of topics on the agenda. If anybody has other things they want to add, happy to take those. So the first thing we have up on the agenda today is some interior fall updates from Steve Ryan, and then we also have a NetAvark VLAN demo from Philippe, and then I think Mario was planning to do an update on
some remote machine stuff for Podman, but I don't see him now, so I'm not sure if he could attend or not. So we'll see if he hops in, and we'll go ahead and do that.
So with that, I'm going to hand it over to Steve.
Steve Ryan
Steve Ryan
11:40
Alright.
Here, let me get my webcam.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
11:47
Hopefully you have better luck sharing than I did. It was not happy with me today.
Steve Ryan
Steve Ryan
11:51
Technology, yeah?
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
11:53
Yeah, it's good.
Steve Ryan
Steve Ryan
11:55
But, hi! Yeah, I'm, Steve Ryan, if you haven't been in me and work on the Materia Project. I've got a, just a quick little update, let me,
Sharon, I have some slides.
Mercifully short, don't worry. But,
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
12:15
Brauner to those when you're done, Steve, after the meeting, please?
Steve Ryan
Steve Ryan
12:19
Yeah, of course. Thank you, I can…
We'll get into the meeting chat right now before I forget.
But…
Okay.
So, hopefully I did this right. Can everyone see my screen?
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
12:48
Looks good to me.
Cool.
Steve Ryan
Steve Ryan
12:50
Hi! Alright, so, yeah, I'm Steve Ryan,
I am the… I like to say I'm the head dev of the Materia Project, I'm the only dev of the Materia Project, but
And this is the, I like to try to give, you know, little 6-month, half-year updates. This was, obviously supposed to be… I was supposed to give this back at the, or I wanted to give this back at the October meeting, but completely missed it on my calendar, so…
This is the, the fall-ish update.
And,
for those who don't know, what is Materia? Materia is a GitOps tool for orchestrating applications via quadlets. It's, it's been working on it for…
About 2 or 3 years now, I think this is actually a, this will have been a year since I first presented.
To the Podman Community Meeting, and it covers the full lifecycle of getting quadlets onto machines, so install… it installs, removes, and updates files as they're changed in your, GitOps source of truth. It starts and stops SystemD services, restarts when certain… when certain files are updated or removed.
We can, insert
create, or create, insert, and update Podman secrets, and it can also template all of these files via, you know, standard Kubernetes, like, Go template style, and it's designed to run as either a puppet style, you know, just a…
Materia apply, or it can run as a continuous reconciliation server.
And, what's your call? This year? So the…
I think last time I presented was in April, so this is about,
what, 6 months of updates?
We've had 2 major versions and, probably about 5 or 6 point releases.
It was a little slower than I was expecting, because I, I moved across the country during the time period, but… Anyway, major feature updates. First one is, MateriaNow supports automated rollback for failed updates, so if…
If a Materia update runs, there's a stabilization period at the end of it, where it waits to make sure that any started, stopped, restarted services get to their expected states, and Materia now can detect if it gets into an incorrect state, and revert the update back to either the,
the last successfully applied Git revision, or Materia can also use OCI images as a source of truth, so it'll revert to a previous image digest.
Second is, Instance SystemD units, so you can now…
materia groups its quadlets into what I refer to a component, so just a directory with quadlets and a Mathis file describing services, and those, components now support SystemD instances, much like the rest of SystemD, which is,
I don't know. It's been… it's a type of feature where I don't know if anyone called for it, but I like it for video game servers, so… that's why it's there.
But, it's, the… yeah, it's useful. Third feature, we now have a full Varlink API.
Which I think is a little ironic, because I know Podman's original API was Varlink, and we… they moved away from it, but
I don't know, it seems better now, and I've been, greatly enjoying it, so there's, bolts. Currently, the Varlink API is accessible when run in server mode, you know, allows you to,
Do remote control of telling it to run updates, check the facts that are available to the system, check health status, of course, the most recent revision applied, stuff like that.
With future updates being… adding some support to it for the CLI mode as well.
Fourth…
just a better fax collection in general. There's now a… it… Materia collects Ansible-style fax before it runs to figure out what components should be installed, what network interfaces are available, exposes all these templates. That is now much more,
coherently collected, and, expandable, extendable, expandable, and…
just more useful. Be using a lot for more… Complicated templates of quadlets.
In the… in my quadlets. And, finally, just a whole lot of quality of life improvements. I've gotta sign binaries and, containers done via cosine. There's Prometheus metric support, there's…
Like I said, better fax generation, so better metrics support in general. Server mode has gotten a lot of touch-ups,
the Varlink API, a lot better logging, a lot better, a lot cleaner templating system, and… Just…
a whole much better experience than, I think, the last time I presented. And now using the, the actual native Podman bindings instead of, wrapping the CLI tool, which gets, surprising… got me surprisingly far.
And then just a, quick what's next.
is, right now, the biggest feature is, having Materia Instance run as root, being able to, control and delegate tasks to instances running as rootless. This has come up mostly out of a, there's been a desire from.
Right now, a specific project, which I won't talk about, I don't know if the…
Developer behind it is, making it public yet, but…
there's been a lot of talk about how to automate and use, signed images and trusted images with Materia, and this is, so that you can have… this can… The root-to-root list communication, so that you can have a root instance handling,
downloading the source and doing anything like creating user accounts, SCLinux policies, stuff like that, and then delegating to a… another Materia instance, perhaps running in one of those recently created accounts, to actually build and sign and trust the image
just for that user account. So this has come up a few times by,
From a few… from a few users who have been wanting to do that.
Second is component namespacing, just to…
Similar to Docker Compose having all their… when you start compose project containers are namespaced,
Remote attribute support, that's a… this is the big one, and it kind of leads into, number 4, the road to 1.0, which is… I'm hoping to get a official API-stable
1.0 release out sometime in 2027, including more, like, enterprise-y support features, like open BAO slash vault support, or…
Yeah, the solidified public API, Varlink API, stuff like that.
And… Yeah, this is,
just, that's the main update since then, there's just some links to the site. We are also… I've got…
The project's been on GitHub, I now also have a, a tangled hub, or a tangled mirror.
That is, running on its own,
not, that's the word Tangled uses, a Gitzer self-hosted server for that. Looking to move that over, so if anyone has…
is in that AT Proto ecosystem and has tips on that, please let me know.
It's a big change, but…
But yeah, so that's about it. Just a quick update, I do have a demo on the rollback, but I see there is some other stuff on the meeting, so…
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
20:37
I think we have time, unless it's, like, a 30-minute demo. If you've got a 5-10 minute demo, I think we're good.
Steve Ryan
Steve Ryan
20:42
No, yeah, sure, I can… It should only be, well, ideally, 5 minutes, if rollback works correctly, so…
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
20:50
I know the next topic we have is probably a 5-minuteer, and I'm not sure if the third person's going to be able to come today or not.
Steve Ryan
Steve Ryan
20:56
Okay, but let me… Let me stop that, I have a terminal window open.
Let's switch to sharing that.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
21:14
Besides, it's always good to test the demo gods.
Steve Ryan
Steve Ryan
21:18
So, yeah, this is, I was like, okay, so, let me get this zoom overlay out the way.
Alright, so… I've got two windows here.
Excuse me, just a, we have a, just a VIM session open to a,
a container quadlet, and we're… another one is SSH to a live server. This is not a debate on setting up a VM for this, but I figured, you know what, what's easier? Just breaking my own home infrastructure. So,
So this is her ZRA, this is a little thing center running in my closet.
And I'm going to show off the new rollback functionality.
So, wrong directory. So first, we're just going to pop in…
And… take a look, so this varlib materia…
I hope, Eric, is the text readable? Do I need to… Make a bigger idle?
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
22:13
If you could pop it up one or two, it'd probably be good.
Steve Ryan
Steve Ryan
22:16
How's that?
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
22:16
Yep. Much better.
Steve Ryan
Steve Ryan
22:19
So, this varlib materia source directory that I'm in is just, it's where Materia stores a local copy, you know, a cache of whatever the remote source of truth is.
So right now, I'm using a git source, and we can just see I'm at…
whatever this revision is, I'm not gonna show the commit because it's just a bunch of…
commit messages of, broke this, fix this, broke this. Like I said, this is my personal repo.
But, so yeah, we can see we're on this git commit.
And if we run Materia right now, Boop.
run material right now, just to tell it to generate a plan. There's no changes made, nothing needs to be done.
So… Let's break this.
So pop over here, this is a,
This is a quadlip file on my local machine in my Materia repo.
We're going to change this port template from a nice, safely templated port variable to a 90-90, which I know is already in use on this remote machine.
So we know that's going to cause a problem when it tries to start.
So I'll just save…
break…
Fresh RSS. This is the, container for the… well, you can see in the description above the, I run a fresh RSS instance.
And we're going to break, we're going to push that.
We're going to, load my SSH keys in a… another window real fast.
There we go. Sorry, I switched to using a YubiKey recently, and
Muscle ha- muscle memory, old habits.
But, okay.
So we push that. We can see now, if we run the plan, that it will,
detect some changes to be made. It's going to update the fresh RSS container, run a daemon reload, and restart the container.
If you haven't seen Materia before, this is also a great little demonstration of kind of how it works.
But so yeah, that's what we… that's what's supposed to happen.
And actually, let's, pop back real fast to the source repo. We can see it's pulled.
the newest revision. This is a… head is now on a different revision.
And so we're just going to run, and we're going to pretend that everything… we think things are going to work. We run the update.
Alright, generate a plan, and we can already see right here that… There's a failure.
Oh, okay. There's a failure, it rolled back the Git repository, and
It generated what's called a rollback plan, and applied it Looks like there was a…
Little bit of a problem. Let's see which version got rolled back.
Oops.
I think I see the problem. Okay, well…
So, yeah, so the rollback,
The demo didn't quite work as well as I hoped, but, you can at least see the… the, the plan here. I believe what, what you want to call it, that it…
It detected that the services failed, it initiated a rollback, and that it went to roll back to this revision, the original, or
Which we call this revision. Unfortunately, what I think happened is,
I hadn't run a update with this, 2F6D revision saved, so it didn't realize that that was the right revision to roll back to, so it just tried to roll back to its current revision, which was…
41907. So that was on me. I shouldn't have showed off the planning feature there.
But, on the other hand, you can at least see the,
You can see the general gist of it.
But yeah, I could fix it by, well…
Let's see if I can…
Push it out real fast…
Give it a known working one.
Okay, so now we're at… now our working state, let's give it… let's not generate that plane again, so we…
You know, we have an actual guaranteed working revision installed.
And, alright, we see the rollback happening again.
And we see, there we go, this time the,
the proper… the proper rollback we expected. It, went back to the…
The correct version, reload the host, and restart the container… er, attempted to start the container again successfully.
So, yeah, that was the… so, yeah, that's how the rollback process works. Sorry for the little bit of delay there, but…
I, it is… rollback is still an experimental feature, I…
Guess I need to update so a plan doesn't save that as in a properly applied,
Properly applied revision.
But… Yeah, so that's it, that's the demo.
It work… it's… works most of the time, I swear.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
28:17
Always good to have a low fudge factor on the demo.
Steve Ryan
Steve Ryan
28:19
Yeah. Well, you know, now you guys can see this, this is run on a real machine, and sometimes… yeah.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
28:26
I can't. Things happen.
It's for Steve.
Great. Not hearing any. Thank you, Steve, for coming again, and look forward to your next update.
Steve Ryan
Steve Ryan
28:40
Thank you.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
28:41
Philippe… Are you ready?
Brno-Thorium-0a220
Brno-Thorium-0a220
28:45
Not yet, but I will try.
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
28:49
Okay.
It's all yours.
Talking about NetEvart Veland demo, is it?
Brno-Thorium-0a220
Brno-Thorium-0a220
29:01
Am I sharing? Yep.
Yeah, so I'm adding, support for ULAN sub-interfaces in the work.
A pull request is staying reviewed, so… But it,
When you create a Mac VLAN or IP VLAN,
interfaces. It will let you specify a parent interface.
With a dot in the name, which is interpreted as sub-interface and network.
We'll create the sub-interface automatically.
That's how it works in Docker, and we will have it as well.
It was supported even before, but only when you created the interface manually.
And now, the NetAfart will do that automatically.
I will show you the… And this is in my WorkVoL machine.
And this is how the command look like.
This is just standard Mac VLAN interface.NET gateway, and so on. And there is the parent interface. You see that this is the real interface.
And I'm creating it with, VLAN ID 50.
So… And you can see that it doesn't exist yet.
it will be created automatically when I… Start a container.
Beastie.
And see that in the container, there is the interface.
IP I specified, and on the host…
You can see that the interface was created automatically.
Now I can try to pink…
A gateway, which is my laptop.
to conceive.
Rule arcs.
Kind of surprise for a live demo.
And… Now, when I stop the container.
The interface was removed.
basically it.
No questions or comments?
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
32:22
That looked good to me.
Anybody else? Comments, questions?
Okay, great. Thanks, Philip.
I could stop unsharing. Mario, were you going to do a demo or talk today a little bit?
Mario Loriedo
Mario Loriedo
32:44
No, I did, so my demos at the…
Tom Sweeney (Red Hat LLC)
Tom Sweeney (Red Hat LLC)
32:49
Okay. I wasn't clear if you were gonna do it here as well, or not.
So, that's okay. So, with that, that's all that we had on the agenda today, so I'll open it up for any, discussion, topics, questions that anybody has in general for anyone.
And while you're thinking about that, I'll just put in a next reminder that our next meeting, for the Podman Community Meeting anyways, will be on Tuesday, February 2nd, 2027, which is hard for me to say and believe that we'll be in 2027.
And then, of course, we also have the office hour meetings, which go on every…
Monday and Thursdays as well, either at 10.30 or 11.30 Eastern Standard… Eastern Time… standard time at the moment.
So… Any other questions?
plummets.
Great. Hearing a whole lot of silence. So with that, I think we'll go ahead and wrap up the meeting. Thank everybody for coming today. Thanks, Philippe and Steve, both for doing the demos and the talks.
We'll see you in a couple months.
Brno-Thorium-0a220
Brno-Thorium-0a220
34:02
Right? How are you?
Šimon Brauner
Šimon Brauner
Bye.
```
