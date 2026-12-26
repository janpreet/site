---
layout: post
title:  "Kado: One YAML File for Ansible and Terraform"
date:   2024-07-29 20:15:29 -0500
categories: tech
tags: [open-source, infrastructure, devops, golang, ai]
description: "The story behind Kado, a Go tool for infrastructure management, built in late-night sessions after the toddler went to sleep."
comments: false
permalink: /kado-story
ai_assisted: true
---

For the past month my evenings have gone into [Kado](https://github.com/janpreet/kado){:target="_blank" rel="noopener"}. With a toddler at home, that means the hours after bedtime, often until midnight. This is the story of how it came about. A technical post on how I use it should follow.

I use both Ansible and Terraform in my homelab and got tired of switching between them. I wanted to drive both from a single YAML file.

My wife came up with the name, designed the logo, and named a good part of what's inside it: "beads," "relay," "path," and the `kado set` command are all hers.

![Kado logo](/assets/2024-07-29-kado-story/kado.png){:height="250" width="300"}

The dotted lines coming off the "d" are the beads, joining up into one thing.

I chose Go, and I liked it a lot. There wasn't a single problem I couldn't solve in a straightforward way.

How it fits together:

- **Beads** live in `.kd` files. I made up the extension and wrote a formatter for it, with support for comments.
- **Beads hold your infrastructure code**, and the settings come from one `config.yaml`.
- **Templates** have their own format and parsing functions.
- **Policies** for the Terraform plan and the Ansible playbook are in Rego. Writing them is when I realised OPA is basically a JSON parser with a policy language on top.

The first real test was a Kubernetes cluster on my two-node Proxmox setup, with Ansible and Terraform both run by Kado. It worked. I plan to destroy it and build it again so I can write down the steps with screenshots.

There is also [Kado-ai](https://pkg.go.dev/github.com/janpreet/kado-ai){:target="_blank" rel="noopener"}, a separate Go module that analyses infrastructure code and suggests changes. It reads a `~/.kdconfig` file. I've been using it with Claude for Proxmox recommendations, and it has been useful.

Next up: more IaC tools, proper documentation, and maybe opening it up for contributions.

Many thanks to my wife for her ideas and support, to my family, and to God for the opportunity and the ability to do this.
