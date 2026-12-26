---
layout: post
title:  "A GHCR Badge Generator in Rust"
date:   2024-08-10 20:15:29 -0500
categories: tech
tags: [rust, open-source, devops, ai]
description: "A small Rust tool that makes pull-count badges for Docker images on GitHub Container Registry, written at night to learn the language."
comments: false
permalink: /rust-badge-generator
ai_assisted: true
---

I wanted pull-count badges for my Docker images on GitHub Container Registry (GHCR), so I made a small generator for them. [The code is here](https://github.com/janpreet/rust-badge-generator){:target="_blank" rel="noopener"}.

A quick script would have done the job. I wrote it in Rust because I had just come off learning Go for [Kado](/kado-story) and wanted to keep going.

It happened over a few weeks of nights, after the toddler was asleep. The borrow checker was annoying and usually right. Lifetimes took me longer.

Testing is where I gave up. I went through a lot of attempts, and what's in the repo is the simplest test I could get to pass. Don't judge it too harshly.

It's overengineered for what it does, but my repos have their download badges now, and I respect Rust developers more than I did before.

Kado isn't finished, by the way. My wife and I track it in Jira like a real company, and she has ideas for the next feature.
