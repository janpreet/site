---
layout: post
title:  "How My Home Network Got Here"
date:   2024-08-14 20:15:29 -0500
categories: tech
tags: [home-lab, networking, self-hosted, ai]
description: "My home network from 2021 to 2024: mesh, MoCA, Firewalla, VLANs, fiber behind CGNAT, and UniFi."
comments: false
permalink: /home-network
ai_assisted: true
---

I have been meaning to write this down for a while. This is how my home network went from one mesh kit in 2021 to what it is now.

## 2021: Orbi mesh

I started with an Orbi mesh system. Mesh was what everyone was buying, and it is good at getting rid of dead zones. Performance was the weak spot, because the satellites were talking to the router over Wi-Fi too.

## 2022: MoCA

MoCA adapters run a wired network over the coax cable that is already in the walls. MoCA 2.5 goes up to 2.5 Gbps with 3 to 4 ms of latency. I used it as the wired backhaul for the Orbi satellites, and that made the mesh a lot better.

Two things to do if you try this:

- **Fit a Point of Entry (PoE) filter** where the cable enters the house, before the first splitter. It stops your MoCA signal leaking out to the cable network, and reflects it back inside, which can help signal strength.
- **Set a password on the adapters.** It encrypts the traffic and keeps other devices from joining.

## Late 2022: Firewalla and VLANs

I put a Firewalla in as the router and moved the Orbi to bridge mode. Then I bought managed switches and Meraki Go access points so I could use VLANs.

VLANs took me a while. I spent a lot of hours on devices that couldn't talk to each other when they should, or could when they shouldn't. What I learned:

- **Match the VLAN ID to the third octet of the subnet.** 10.10.34.0/24 is VLAN 34. You will never have to look it up.
- **Vendors use different words for the same thing.** What Cisco calls a default VLAN, others call the PVID.
- **One device on the port means an access port.** Traffic comes in untagged and the switch tags it.
- **Trunk ports are only for other VLAN-aware gear**, like another switch or the router.
- **Stay off the default VLAN** where you can, so everything is on a VLAN because you put it there.

The switches are a mix of TP-Link and Netgear, and they work fine with everything else. You don't need one vendor.

The networks are split like this:

- **Trusted**: our own devices and work machines.
- **Untrusted**: guests, and anything that needs internet but has no business seeing the rest of the house.
- **IoT quarantine**: some smart home devices, on their own.
- **Media**: TVs and streaming boxes, so I can prioritise them.

## 2023: Fiber, and CGNAT

Then we got fiber. It came with CGNAT, which gets in the way of port forwarding and reaching home from outside. My ISP offered a static IP for a monthly fee. I went with IPv6 and a VPN server on the Firewalla instead, which costs nothing extra.

These days I mostly use Tailscale, running on my Synology NAS. It works behind CGNAT without any fuss. The encryption is heavy for a NAS though, and I ended up maxing out its RAM so I could stream our own media away from home. If yours is slow on other networks, [this Firewalla thread](https://help.firewalla.com/hc/en-us/community/posts/25365367131539/comments/25366143921299){:target="_blank" rel="noopener"} is what helped me.

For failover I first kept both cable and fiber. Now it's fiber, with my phone's 5G hotspot as the backup through Firewalla's Wi-Fi SD.

### Smart Queues

I also set up CAKE and Smart Queues, so video calls and games stay usable when something big is downloading. It took a lot of trial and error to get right.

### DNS

DNS goes through NextDNS, for ad blocking, malware domains and custom rules. Our phones have a profile, made with Apple Configurator, that keeps them on DNS-over-HTTPS even on cellular. I thought about running my own resolver with Unbound. NextDNS is less work, so it stayed.

## 2024: UniFi

Meraki announced the end of life of the Go line, so I moved the access points to UniFi, and added a CloudKey+ for wired UniFi cameras. Neither needs a licence, which is a big part of why I had picked Meraki Go in the first place.

If you know cloud providers: UniFi is AWS. It has everything, somewhere, a few menus deep. Meraki Go was more like Azure or GCP, with less to adjust and the setting usually where you expect it. No offence to anyone.

The Firewalla is still the router, and I'm happy with it.

## Next

- UniFi cameras in HomeKit through Scrypted, recording to the Synology.
- Maybe the UniFi doorbell.
- A proper rack.

[Note: Network diagram to be added as soon as I get some time and patience to make it]
