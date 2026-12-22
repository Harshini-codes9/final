"""
Agent 2 — Scraper Agent
Collects social media posts relevant to a client's industry.
Uses mock/seed data by default. A real Scrapy spider stub is included.
"""

import json
import os
import random
from datetime import datetime, timedelta

from config import RAW_DATA_PATH


# ============================================================
# SEED POST POOL
# ============================================================

SEED_POSTS = [

    # AI / Tech
    {
        "text": "AI is no longer a buzzword — it's the backbone of modern business strategy. Companies that integrate machine learning into their operations see up to 40% efficiency gains. The future belongs to those who automate smartly.",
        "likes": 1240,
        "comments": 87,
        "shares": 310,
        "topic_hint": "AI",
    },
    {
        "text": "The rise of generative AI is transforming content creation, coding, customer support, and even legal drafting. We're in the most exciting era of tech since the internet itself.",
        "likes": 980,
        "comments": 134,
        "shares": 270,
        "topic_hint": "AI",
    },
    {
        "text": "Large Language Models are not just for chatbots. Enterprises are deploying them for document analysis, internal search, and automated reporting. The ROI is undeniable.",
        "likes": 870,
        "comments": 65,
        "shares": 190,
        "topic_hint": "AI",
    },
    {
        "text": "Prompt engineering is the new programming. Knowing how to talk to AI models is a skill that will define careers in the next decade.",
        "likes": 1560,
        "comments": 203,
        "shares": 445,
        "topic_hint": "AI",
    },
    {
        "text": "AI ethics matters more than ever. As models become embedded in hiring, lending, and healthcare, we need transparency, fairness, and accountability baked in from day one.",
        "likes": 720,
        "comments": 98,
        "shares": 155,
        "topic_hint": "AI",
    },
    {
        "text": "Computer vision is quietly revolutionizing manufacturing. Real-time defect detection reduces waste by 30% on average. This is AI that pays for itself in months.",
        "likes": 640,
        "comments": 52,
        "shares": 120,
        "topic_hint": "AI",
    },

    # Cloud / SaaS
    {
        "text": "Cloud migration isn't optional anymore — it's survival. Businesses still running legacy on-prem infrastructure are falling behind on speed, security, and cost efficiency.",
        "likes": 890,
        "comments": 76,
        "shares": 200,
        "topic_hint": "cloud",
    },
    {
        "text": "Multi-cloud strategy is the new enterprise standard. Locking into one provider is a liability. Flexibility = resilience.",
        "likes": 670,
        "comments": 88,
        "shares": 145,
        "topic_hint": "cloud",
    },
    {
        "text": "Serverless computing is changing how developers build products. No servers to manage, pay only for what you use, and scale automatically. This is the future of SaaS infrastructure.",
        "likes": 540,
        "comments": 43,
        "shares": 98,
        "topic_hint": "cloud",
    },
    {
        "text": "The global SaaS market will hit $1 trillion by 2030. If you're building software, you're in the right place at the right time. The question is — are you building fast enough?",
        "likes": 1100,
        "comments": 167,
        "shares": 380,
        "topic_hint": "cloud",
    },

    # Leadership / Management
    {
        "text": "The best leaders I know have one thing in common: they listen more than they talk. Leadership is not about having all the answers — it's about asking better questions.",
        "likes": 2340,
        "comments": 312,
        "shares": 710,
        "topic_hint": "leadership",
    },
    {
        "text": "Psychological safety is the #1 predictor of high-performing teams. If people are afraid to speak up, you're making decisions with incomplete information.",
        "likes": 1890,
        "comments": 245,
        "shares": 560,
        "topic_hint": "leadership",
    },
    {
        "text": "Remote leadership requires intentionality. You can't manage by walking around anymore. Document decisions, over-communicate context, and trust your team's output over their hours.",
        "likes": 1320,
        "comments": 189,
        "shares": 430,
        "topic_hint": "leadership",
    },
    {
        "text": "Feedback is a gift. Build a culture where constructive critique flows in all directions — upward, downward, peer-to-peer. That's how organizations actually improve.",
        "likes": 980,
        "comments": 134,
        "shares": 290,
        "topic_hint": "leadership",
    },
    {
        "text": "Your team's culture is defined by what behavior you tolerate, not what you preach. Actions speak louder than mission statements.",
        "likes": 2100,
        "comments": 287,
        "shares": 620,
        "topic_hint": "leadership",
    },

    # EdTech / Learning
    {
        "text": "Microlearning is the future of corporate training. 5-minute focused modules beat 2-hour workshops every time for retention and application. Less is more when it comes to learning.",
        "likes": 760,
        "comments": 91,
        "shares": 210,
        "topic_hint": "education",
    },
    {
        "text": "The half-life of a technical skill is now 2.5 years. Continuous learning isn't a nice-to-have — it's a survival skill in the modern workforce.",
        "likes": 1450,
        "comments": 178,
        "shares": 390,
        "topic_hint": "education",
    },
    {
        "text": "Personalized learning pathways powered by AI can improve student outcomes by up to 50%. Education technology isn't replacing teachers — it's giving them superpowers.",
        "likes": 890,
        "comments": 112,
        "shares": 245,
        "topic_hint": "education",
    },
    {
        "text": "The LinkedIn Learning data is clear: employees who spend time on learning are 47% less likely to be stressed and 39% more likely to feel productive. Invest in your people.",
        "likes": 1100,
        "comments": 143,
        "shares": 310,
        "topic_hint": "education",
    },
    {
        "text": "Cohort-based courses outperform self-paced ones by 3x in completion rates. Community is the missing ingredient in most e-learning platforms.",
        "likes": 670,
        "comments": 88,
        "shares": 175,
        "topic_hint": "education",
    },

    # Digital Marketing
    {
        "text": "Short-form video is the highest-ROI content format right now. A 60-second LinkedIn video gets 3x more reach than a text post with the same information. Are you leveraging it?",
        "likes": 1780,
        "comments": 234,
        "shares": 510,
        "topic_hint": "marketing",
    },
    {
        "text": "Personal branding is not optional for executives anymore. Your LinkedIn presence is your digital handshake. 78% of B2B buyers check a seller's social profile before taking a meeting.",
        "likes": 2100,
        "comments": 278,
        "shares": 590,
        "topic_hint": "marketing",
    },
    {
        "text": "Content marketing compounding effect: the post you wrote 6 months ago is still getting views. Unlike paid ads, great content keeps working while you sleep.",
        "likes": 1230,
        "comments": 156,
        "shares": 340,
        "topic_hint": "marketing",
    },
    {
        "text": "The algorithm rewards consistency over virality. Post 3x a week with genuine insight for 90 days and watch what happens to your reach. Slow and steady wins LinkedIn.",
        "likes": 980,
        "comments": 123,
        "shares": 265,
        "topic_hint": "marketing",
    },

    # Strategy / Business
    {
        "text": "The companies that will dominate the next decade are building data moats today. Proprietary data + AI = an insurmountable competitive advantage.",
        "likes": 1560,
        "comments": 198,
        "shares": 430,
        "topic_hint": "strategy",
    },
    {
        "text": "First-mover advantage is overrated. Second-mover advantage — learning from others' mistakes and executing better — wins far more often. Think Google vs. AltaVista.",
        "likes": 1890,
        "comments": 267,
        "shares": 520,
        "topic_hint": "strategy",
    },
    {
        "text": "OKRs only work if leadership models them publicly. When the CEO shares their quarterly goals openly, the whole organization follows. Transparency is infectious.",
        "likes": 870,
        "comments": 109,
        "shares": 230,
        "topic_hint": "strategy",
    },
    {
        "text": "Product-market fit isn't a milestone, it's a moving target. What your customers needed last year may not be what they need today. Stay close to the problem.",
        "likes": 1340,
        "comments": 175,
        "shares": 365,
        "topic_hint": "strategy",
    },

    # Productivity
    {
        "text": "The most productive people I know don't manage time — they manage energy. A 2-hour deep work block in the morning beats 6 hours of distracted grinding.",
        "likes": 2560,
        "comments": 345,
        "shares": 780,
        "topic_hint": "productivity",
    },
    {
        "text": "Saying no is a superpower. Every time you say yes to something that doesn't matter, you're saying no to something that does. Protect your calendar ruthlessly.",
        "likes": 2100,
        "comments": 289,
        "shares": 640,
        "topic_hint": "productivity",
    },
    {
        "text": "Async communication is the unlock for distributed teams. When everyone can respond on their own schedule, you eliminate meeting overload and unlock deep work. Default to async.",
        "likes": 1230,
        "comments": 167,
        "shares": 385,
        "topic_hint": "productivity",
    },
    {
        "text": "The 2-minute rule changed how I work: if it takes less than 2 minutes, do it now. You'll be shocked how many mental loops this closes in a single day.",
        "likes": 1780,
        "comments": 223,
        "shares": 490,
        "topic_hint": "productivity",
    },
]


class ScraperAgent:
    """
    Agent 2 — Scrapes and collects social media posts.

    Returns posts filtered by relevance to the
    client's industry keywords.
    """

    def __init__(self, use_mock: bool = True):
        self.use_mock = use_mock

    def run(
        self,
        client_keywords: list[str],
        n_posts: int = 60
    ) -> list[dict]:
        """
        Main entry point.

        Returns:
        [
            {
                text,
                likes,
                comments,
                shares,
                engagement_score,
                date
            },
            ...
        ]
        """

        if self.use_mock:
            posts = self._mock_scrape(
                client_keywords,
                n_posts
            )
        else:
            try:
                posts = self._scrapy_stub(
                    client_keywords
                )
            except Exception as e:
                print(f"Scraper error: {e}. Falling back to mock data.")
                posts = self._mock_scrape(
                    client_keywords,
                    n_posts
                )

        posts = self._enrich(posts)

        self._save(posts)

        return posts

    # ============================================================
    # MOCK SCRAPER
    # ============================================================

    def _mock_scrape(
        self,
        keywords: list[str],
        n_posts: int
    ) -> list[dict]:
        """
        Return seed posts while boosting posts
        that match the client's keywords.
        """

        pool = SEED_POSTS.copy()

        random.shuffle(pool)

        def relevance(post):

            text_lower = post["text"].lower()

            return sum(
                1
                for keyword in keywords
                if keyword.lower() in text_lower
            )

        pool.sort(
            key=relevance,
            reverse=True
        )

        if len(pool) >= n_posts:

            selected = pool[:n_posts]

        else:

            selected = pool * (
                n_posts // len(pool) + 1
            )

        return selected[:n_posts]

    # ============================================================
    # REAL SCRAPER PLACEHOLDER
    # ============================================================

    def _scrapy_stub(
        self,
        keywords: list[str]
    ) -> list[dict]:
        """
        Placeholder for future real social-media
        scraping integration.
        """

        raise NotImplementedError(
            "Real scraping not yet enabled. "
            "Set use_mock=True or implement a Scrapy spider."
        )

    # ============================================================
    # HELPERS
    # ============================================================

    def _enrich(
        self,
        posts: list[dict]
    ) -> list[dict]:
        """
        Add engagement score and a generated date
        to every collected post.
        """

        base_date = datetime.now()

        enriched = []

        for index, post in enumerate(posts):

            post = post.copy()

            post["engagement_score"] = (
                post["likes"]
                + (2 * post["comments"])
                + (3 * post["shares"])
            )

            post["date"] = (
                base_date
                - timedelta(days=index % 30)
            ).strftime("%Y-%m-%d")

            enriched.append(post)

        return enriched

    def _save(
        self,
        posts: list[dict]
    ):
        """
        Save collected posts to the raw-data JSON file.
        """

        os.makedirs(
            os.path.dirname(RAW_DATA_PATH),
            exist_ok=True
        )

        with open(
            RAW_DATA_PATH,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                posts,
                file,
                indent=2
            )