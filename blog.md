---
layout: page
title: Blog
permalink: /blog/
description: Writing by Ray Muxin Liu on robotics, embodied AI, mathematical thinking, and technical notes from research and systems work.
---

{% assign featured_titles = "From DextrAH-G to DextrAH-RGB|RMP Explained: Motivation, Intuition, and Design" | split: "|" %}
{% assign reading_map_titles = "Welcome to My Blog|A Brief Note on Mathematical Writing" | split: "|" %}

<section class="blog-layout">
  <aside class="blog-sidebar" aria-label="Blog navigation">
    <div class="blog-sidebar-card">
      <p class="blog-kicker">Navigate</p>
      <nav class="blog-sidebar-nav">
        <a href="#featured-writing">Featured Writing</a>
        <a href="#dextrah-post">DextrAH</a>
        <a href="#rmp-post">RMP</a>
        <a href="#robot-policy-diagrams">Robot Policy Diagrams</a>
        <a href="#reading-map">Reading Map</a>
        <a href="#more-writing">More Writing</a>
      </nav>
    </div>
  </aside>

  <section class="blog-index-shell">
    <section id="featured-writing" class="blog-featured">
      <div class="blog-section-head">
        <p class="blog-kicker">Featured Writing</p>
        <h1>Robotics notes</h1>
        <p>
          Technical explanations of robot learning, motion generation, and the
          ideas that connect learning systems to physical behavior.
        </p>
      </div>

      <div class="blog-grid">
        {% for featured_title in featured_titles %}
          {% for post in site.posts %}
          {% if post.title == featured_title %}
            <article id="{% if post.title == 'From DextrAH-G to DextrAH-RGB' %}dextrah-post{% else %}rmp-post{% endif %}" class="blog-card">
              <a href="{{ post.url | relative_url }}">
                <div class="card-media">
                  {% if post.video %}
                    <img
                      class="card-poster"
                      src="{% if post.poster %}{{ post.poster | relative_url }}{% else %}{{ '/assets/images/blog/dextrah_blog_poster.jpg' | relative_url }}{% endif %}"
                      alt="Preview image for {{ post.title }}"
                    >
                    <img
                      class="card-preview"
                      src="{% if post.preview %}{{ post.preview | relative_url }}{% else %}{{ '/assets/images/blog/dextrah_blog_preview.webp' | relative_url }}{% endif %}"
                      alt="Animated preview for {{ post.title }}"
                    >
                  {% endif %}
                </div>
                <div class="card-content">
                  <h2 class="card-title">{{ post.title }}</h2>
                  <time class="card-date" datetime="{{ post.date | date_to_xmlschema }}">
                    {{ post.date | date: "%b %-d, %Y" }}
                  </time>
                  {% if post.tags %}
                    <p class="card-tags">
                      {% for tag in post.tags limit: 3 %}
                        <span class="tag">#{{ tag }}</span>
                      {% endfor %}
                    </p>
                  {% endif %}
                </div>
              </a>
            </article>
          {% endif %}
          {% endfor %}
        {% endfor %}
      </div>
    </section>

    <section id="robot-policy-diagrams" class="blog-secondary">
      <div class="blog-section-head">
        <p class="blog-kicker">Interactive library</p>
      </div>
      <article class="blog-card">
        <a href="{{ '/blog/robot-policy-diagrams/' | relative_url }}" style="display:flex;align-items:center;flex-wrap:wrap;gap:1rem;padding:1rem">
          <svg viewBox="0 0 340 124" aria-hidden="true" style="width:100%;max-width:340px;height:auto;flex:1 1 250px">
            <rect width="340" height="124" rx="12" fill="#f2f6fb"/>
            <g fill="#4378d2"><rect x="21" y="54" width="14" height="14" rx="3"/><rect x="39" y="54" width="14" height="14" rx="3"/></g>
            <rect x="57" y="54" width="14" height="14" rx="3" fill="#9053c5"/>
            <rect x="111" y="35" width="94" height="52" rx="9" fill="#dceafa"/>
            <text x="158" y="66" font-family="sans-serif" font-size="15" text-anchor="middle" fill="#172c46">Policy</text>
            <path d="M78 61H103m-7 -5 7 5 -7 5M213 61H238m-7 -5 7 5 -7 5" fill="none" stroke="#172c46" stroke-width="2"/>
            <path d="M248 43C273 19 289 68 320 41M248 61C273 37 289 86 320 59M248 79C273 55 289 104 320 77" stroke="#008574" fill="none" stroke-width="3"/>
          </svg>
          <div class="card-content" style="flex:2 1 260px">
            <h2 class="card-title">Robot Policy Diagram Library</h2>
            <p>Follow the path from camera images to robot actions. Compare π₀, π₀-FAST, π₀.₅ and Ora in one view.</p>
            <strong>Explore diagrams →</strong>
          </div>
        </a>
      </article>
    </section>

    <section id="reading-map" class="blog-secondary">
      <div class="blog-section-head">
        <p class="blog-kicker">Reading Map</p>
        <h2>About these notes</h2>
        <p>
          Two short entries on the purpose of this blog and the approach behind
          its technical explanations.
        </p>
      </div>

      <div class="featured-list">
        {% for post in site.posts %}
          {% if reading_map_titles contains post.title %}
            <article class="featured-post">
              <a class="featured-post-link" href="{{ post.url | relative_url }}">
                <div class="featured-post-meta">
                  <span>{{ post.date | date: "%b %-d, %Y" }}</span>
                  {% if post.tags and post.tags.size > 0 %}
                    <span>{{ post.tags[0] | replace: "_", " " }}</span>
                  {% endif %}
                </div>
                <h3>{{ post.title }}</h3>
                <p>{{ post.content | markdownify | strip_html | normalize_whitespace | truncate: 220 }}</p>
              </a>
            </article>
          {% endif %}
        {% endfor %}
      </div>
    </section>

    <section id="more-writing" class="blog-secondary">
      <div class="blog-section-head">
        <p class="blog-kicker">More Writing</p>
        <h2>Research perspective</h2>
      </div>

      <div class="featured-list">
        {% for post in site.posts %}
          {% if post.title == "Toward General Physical Intelligence" %}
            <article class="featured-post">
              <a class="featured-post-link" href="{{ post.url | relative_url }}">
                <div class="featured-post-meta">
                  <span>{{ post.date | date: "%b %-d, %Y" }}</span>
                  <span>robotics</span>
                </div>
                <h3>{{ post.title }}</h3>
                <p>{{ post.content | markdownify | strip_html | normalize_whitespace | truncate: 220 }}</p>
              </a>
            </article>
          {% endif %}
        {% endfor %}
      </div>
    </section>
  </section>
</section>
