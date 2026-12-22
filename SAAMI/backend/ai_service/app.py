"""
SAAMI AI Backend
FastAPI API for the 5-agent social media content pipeline.

Pipeline:
Client Profile → Scraper → Analyst → Content → Design
"""

import os
import sys
from pathlib import Path
from collections import defaultdict
from datetime import datetime, timedelta

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse


# ============================================================
# IMPORT PATH
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

sys.path.insert(
    0,
    str(BASE_DIR)
)


# ============================================================
# AGENTS
# ============================================================

from agents import (
    ClientProfileAgent,
    ScraperAgent,
    AnalystAgent,
    ContentAgent,
    DesignAgent,
)

from config import OUTPUT_DIR


# ============================================================
# FASTAPI APP
# ============================================================

app = FastAPI(
    title="SAAMI AI Backend",
    description="AI-powered social media analysis and content generation",
    version="1.0.0",
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# INITIALIZE AGENTS
# ============================================================

client_agent = ClientProfileAgent()

scraper_agent = ScraperAgent(
    use_mock=True
)

analyst_agent = AnalystAgent()

design_agent = DesignAgent()


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
def root():

    return {
        "success": True,
        "message": "SAAMI AI Backend is running 🚀",
        "service": "SAAMI AI Pipeline",
        "version": "1.0.0",
    }


@app.get("/health")
def health():

    return {
        "success": True,
        "status": "healthy",
    }


# ============================================================
# GET ALL CLIENTS
# ============================================================

@app.get("/clients")
def get_clients():

    try:

        clients = client_agent.get_all_clients()

        return {
            "success": True,
            "count": len(clients),
            "clients": clients,
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to load clients: {str(error)}",
        )


# ============================================================
# GET SINGLE CLIENT
# ============================================================

@app.get("/clients/{client_id}")
def get_client(
    client_id: str
):

    try:

        client = client_agent.get_client(
            client_id
        )

        if not client:

            raise HTTPException(
                status_code=404,
                detail="Client not found",
            )

        return {
            "success": True,
            "client": client,
        }

    except HTTPException:

        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Failed to load client: {str(error)}",
        )


# ============================================================
# ANALYZE TRENDS
# ============================================================

@app.post("/analyze")
def analyze_trends(
    client_id: str,
):
    """
    Run only the Client Profile → Scraper → Analyst pipeline.

    This endpoint is used by the Trend Analysis page.

    It does NOT generate content.
    It does NOT generate images.

    Pipeline:

        Client Profile
              ↓
          Scraper
              ↓
          Analyst
              ↓
       Trend Analysis
    """

    try:

        # ----------------------------------------------------
        # 1. GET CLIENT
        # ----------------------------------------------------

        client = client_agent.get_client(
            client_id
        )

        if not client:

            raise HTTPException(
                status_code=404,
                detail="Client not found",
            )


        # ----------------------------------------------------
        # 2. BRAND CONTEXT
        # ----------------------------------------------------

        brand = client_agent.get_brand_context(
            client_id
        )

        full_brand = {
            **client,
            **brand,
        }


        # ----------------------------------------------------
        # 3. SCRAPER
        # ----------------------------------------------------

        print(
            "\n🕷️ Trend Analysis — Scraping posts..."
        )

        posts = scraper_agent.run(
            client_keywords=full_brand.get(
                "keywords",
                []
            ),
            n_posts=60,
        )

        if not posts:

            raise HTTPException(
                status_code=400,
                detail="No social media posts were collected",
            )

        print(
            f"   ✓ {len(posts)} posts collected"
        )


        # ----------------------------------------------------
        # 4. ANALYST
        # ----------------------------------------------------

        print(
            "🧠 Trend Analysis — Analysing posts..."
        )

        analysis = analyst_agent.run(
            posts
        )

        trends = analysis.get(
            "top_trends",
            []
        )

        if not trends:

            raise HTTPException(
                status_code=400,
                detail="No trends were detected",
            )

        print(
            f"   ✓ {len(trends)} top trends detected"
        )


        # ----------------------------------------------------
        # 5. RESPONSE
        # ----------------------------------------------------

        return {

            "success": True,

            "message": "Trend analysis completed successfully",

            "client": {

                "id": full_brand.get(
                    "id",
                    client_id
                ),

                "name": full_brand.get(
                    "name",
                    ""
                ),

                "industry": full_brand.get(
                    "industry",
                    ""
                ),

                "description": full_brand.get(
                    "description",
                    ""
                ),

                "audience": full_brand.get(
                    "audience",
                    ""
                ),

                "products": full_brand.get(
                    "products",
                    ""
                ),

                "tone": full_brand.get(
                    "tone",
                    full_brand.get(
                        "brand_voice",
                        "Professional"
                    )
                ),

                "platforms": full_brand.get(
                    "platforms",
                    []
                ),
            },

            "analysis": analysis,

            "trends": trends,

        }


    except HTTPException:

        raise

    except Exception as error:

        print(
            "\n❌ Trend Analysis error:"
        )

        print(error)

        raise HTTPException(
            status_code=500,
            detail=str(error),
        )



# ============================================================
# ENGAGEMENT INSIGHTS
# ============================================================

@app.get("/engagement/{client_id}")
def get_engagement(client_id: str):
    """
    Generate engagement analytics from the same social-media
    posts collected by the Scraper Agent.

    This endpoint does not invent reach, impressions, platform
    metrics, or sentiment because those fields are not present
    in the current scraper data.

    Returned analytics:
        - total likes/comments/shares
        - total interactions
        - average engagement score
        - engagement growth (recent 7 days vs previous 7 days)
        - daily engagement chart
        - engagement mix
        - top-performing content
        - topic performance
    """

    try:
        # ----------------------------------------------------
        # 1. GET CLIENT
        # ----------------------------------------------------
        client = client_agent.get_client(client_id)

        if not client:
            raise HTTPException(
                status_code=404,
                detail="Client not found",
            )

        # ----------------------------------------------------
        # 2. BRAND CONTEXT
        # ----------------------------------------------------
        brand = client_agent.get_brand_context(client_id)

        full_brand = {
            **client,
            **brand,
        }

        # ----------------------------------------------------
        # 3. SCRAPE POSTS
        # ----------------------------------------------------
        print(
            "\n📊 Engagement Insights — Collecting posts..."
        )

        posts = scraper_agent.run(
            client_keywords=full_brand.get(
                "keywords",
                []
            ),
            n_posts=60,
        )

        if not posts:
            raise HTTPException(
                status_code=400,
                detail="No social media posts were collected",
            )

        # ----------------------------------------------------
        # 4. AGGREGATE CORE METRICS
        # ----------------------------------------------------
        total_likes = sum(
            int(post.get("likes", 0) or 0)
            for post in posts
        )

        total_comments = sum(
            int(post.get("comments", 0) or 0)
            for post in posts
        )

        total_shares = sum(
            int(post.get("shares", 0) or 0)
            for post in posts
        )

        total_interactions = (
            total_likes
            + total_comments
            + total_shares
        )

        total_score = sum(
            int(post.get("engagement_score", 0) or 0)
            for post in posts
        )

        average_score = (
            total_score / len(posts)
            if posts
            else 0
        )

        # ----------------------------------------------------
        # 5. DAILY ENGAGEMENT
        # ----------------------------------------------------
        daily = defaultdict(
            lambda: {
                "likes": 0,
                "comments": 0,
                "shares": 0,
                "interactions": 0,
                "score": 0,
            }
        )

        for post in posts:
            date = post.get("date")

            if not date:
                continue

            interactions = (
                int(post.get("likes", 0) or 0)
                + int(post.get("comments", 0) or 0)
                + int(post.get("shares", 0) or 0)
            )

            daily[date]["likes"] += int(
                post.get("likes", 0) or 0
            )
            daily[date]["comments"] += int(
                post.get("comments", 0) or 0
            )
            daily[date]["shares"] += int(
                post.get("shares", 0) or 0
            )
            daily[date]["interactions"] += interactions
            daily[date]["score"] += int(
                post.get("engagement_score", 0) or 0
            )

        # The scraper creates dates relative to today.
        today = datetime.now().date()

        daily_chart = []

        for offset in range(6, -1, -1):
            current_date = today - timedelta(days=offset)
            key = current_date.strftime("%Y-%m-%d")

            daily_chart.append({
                "date": key,
                "label": current_date.strftime("%a"),
                "interactions": daily[key]["interactions"],
                "score": daily[key]["score"],
            })

        # ----------------------------------------------------
        # 6. GROWTH
        # ----------------------------------------------------
        recent_total = 0
        previous_total = 0

        for date_key, values in daily.items():
            try:
                date_value = datetime.strptime(
                    date_key,
                    "%Y-%m-%d"
                ).date()
            except (TypeError, ValueError):
                continue

            days_old = (today - date_value).days

            if 0 <= days_old <= 6:
                recent_total += values["interactions"]
            elif 7 <= days_old <= 13:
                previous_total += values["interactions"]

        if previous_total > 0:
            growth = (
                (recent_total - previous_total)
                / previous_total
            ) * 100
        else:
            growth = 0

        # ----------------------------------------------------
        # 7. ENGAGEMENT MIX
        # ----------------------------------------------------
        if total_interactions > 0:
            likes_pct = (
                total_likes / total_interactions
            ) * 100

            comments_pct = (
                total_comments / total_interactions
            ) * 100

            shares_pct = (
                total_shares / total_interactions
            ) * 100
        else:
            likes_pct = comments_pct = shares_pct = 0

        # ----------------------------------------------------
        # 8. TOP CONTENT
        # ----------------------------------------------------
        sorted_posts = sorted(
            posts,
            key=lambda post: int(
                post.get("engagement_score", 0) or 0
            ),
            reverse=True,
        )

        top_content = []

        for post in sorted_posts[:5]:
            interactions = (
                int(post.get("likes", 0) or 0)
                + int(post.get("comments", 0) or 0)
                + int(post.get("shares", 0) or 0)
            )

            top_content.append({
                "title": (
                    post.get("text", "")
                    .strip()
                    .replace("\n", " ")
                ),
                "type": post.get(
                    "topic_hint",
                    "General",
                ).title(),
                "engagementScore": int(
                    post.get("engagement_score", 0) or 0
                ),
                "interactions": interactions,
                "likes": int(
                    post.get("likes", 0) or 0
                ),
                "comments": int(
                    post.get("comments", 0) or 0
                ),
                "shares": int(
                    post.get("shares", 0) or 0
                ),
                "date": post.get("date", ""),
            })

        # ----------------------------------------------------
        # 9. TOPIC PERFORMANCE
        # ----------------------------------------------------
        topic_stats = defaultdict(
            lambda: {
                "posts": 0,
                "interactions": 0,
                "score": 0,
            }
        )

        for post in posts:
            topic = (
                post.get("topic_hint")
                or "General"
            ).title()

            interactions = (
                int(post.get("likes", 0) or 0)
                + int(post.get("comments", 0) or 0)
                + int(post.get("shares", 0) or 0)
            )

            topic_stats[topic]["posts"] += 1
            topic_stats[topic]["interactions"] += interactions
            topic_stats[topic]["score"] += int(
                post.get("engagement_score", 0) or 0
            )

        topic_performance = []

        for topic, values in topic_stats.items():
            topic_performance.append({
                "topic": topic,
                "posts": values["posts"],
                "interactions": values["interactions"],
                "averageScore": round(
                    values["score"] / values["posts"],
                    1,
                )
                if values["posts"]
                else 0,
            })

        topic_performance.sort(
            key=lambda item: item["interactions"],
            reverse=True,
        )

        # ----------------------------------------------------
        # 10. RESPONSE
        # ----------------------------------------------------
        return {
            "success": True,
            "client": {
                "id": full_brand.get(
                    "id",
                    client_id,
                ),
                "name": full_brand.get(
                    "name",
                    "",
                ),
                "industry": full_brand.get(
                    "industry",
                    "",
                ),
                "audience": full_brand.get(
                    "audience",
                    "",
                ),
                "tone": full_brand.get(
                    "tone",
                    full_brand.get(
                        "brand_voice",
                        "Professional",
                    ),
                ),
            },
            "postCount": len(posts),
            "metrics": {
                "totalLikes": total_likes,
                "totalComments": total_comments,
                "totalShares": total_shares,
                "totalInteractions": total_interactions,
                "averageEngagementScore": round(
                    average_score,
                    1,
                ),
                "growth": round(growth, 1),
            },
            "engagementMix": {
                "likes": round(likes_pct, 1),
                "comments": round(comments_pct, 1),
                "shares": round(shares_pct, 1),
            },
            "daily": daily_chart,
            "topContent": top_content,
            "topicPerformance": topic_performance[:5],
        }

    except HTTPException:
        raise

    except Exception as error:
        print(
            "\n❌ Engagement Insights error:"
        )
        print(error)

        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


# ============================================================
# RUN COMPLETE AI PIPELINE
# ============================================================

@app.post("/run")
def run_pipeline(
    client_id: str,
    top_trend_idx: int = 0,
    content_topic: str = "",
    platform: str = "LinkedIn",
    content_type: str = "Social Post",
    tone: str = "",
    pipeline_mode: str = "full_pipeline",
):

    """
    Run the complete 5-agent pipeline.

    Query parameters:

        client_id
        top_trend_idx
        content_topic
        platform
        content_type
        tone

    Pipeline:

        1. Client Profile
        2. Scraper
        3. Analyst
        4. Content
        5. Design
    """

    try:

        # ----------------------------------------------------
        # 1. CLIENT
        # ----------------------------------------------------

        client = client_agent.get_client(
            client_id
        )

        if not client:

            raise HTTPException(
                status_code=404,
                detail="Client not found",
            )


        # ----------------------------------------------------
        # 2. BRAND CONTEXT
        # ----------------------------------------------------

        brand = client_agent.get_brand_context(
            client_id
        )

        full_brand = {
            **client,
            **brand,
        }


        top_trend = {}
        analysis = {}

        if pipeline_mode == "full_pipeline":
            # ----------------------------------------------------
            # 3. SCRAPER
            # ----------------------------------------------------
            print("\n🕷️ Agent 2 — Scraping social media posts...")
            posts = scraper_agent.run(
                client_keywords=full_brand.get("keywords", []),
                n_posts=60,
            )
            if not posts:
                raise HTTPException(status_code=400, detail="No social media posts were collected")

            # ----------------------------------------------------
            # 4. ANALYST
            # ----------------------------------------------------
            print("🧠 Agent 3 — Analysing trends...")
            analysis = analyst_agent.run(posts)
            trend_choices = analysis.get("top_trends", [])
            if not trend_choices:
                raise HTTPException(status_code=400, detail="No trends were detected")

            # ----------------------------------------------------
            # TREND INDEX
            # ----------------------------------------------------
            if top_trend_idx < 0:
                top_trend_idx = 0
            if top_trend_idx >= len(trend_choices):
                top_trend_idx = len(trend_choices) - 1
            top_trend = trend_choices[top_trend_idx]
        else:
            print("\n⏭️ Skipping Scraper and Analyst (caption_only mode)...")
            top_trend = {
                "label": content_topic or "General Topic",
                "keywords": [content_topic] if content_topic else ["General"],
                "total_score": 100,
                "sample_posts": []
            }


        # ----------------------------------------------------
        # 5. CONTENT
        # ----------------------------------------------------

        print(
            "✍️ Agent 4 — Generating AI content..."
        )

        content_agent = ContentAgent()


        requested_topic = (
            content_topic.strip()
            if content_topic
            else ""
        )


        if not requested_topic:

            requested_topic = (
                top_trend.get(
                    "label",
                    ""
                )
            )


        requested_tone = (
            tone.strip()
            if tone
            else full_brand.get(
                "tone",
                "Professional"
            )
        )


        caption = content_agent.run(

            trend=top_trend,

            brand=full_brand,

            content_topic=requested_topic,

            platform=platform,

            content_type=content_type,

            requested_tone=requested_tone,
        )


        # ----------------------------------------------------
        # 6. DESIGN
        # ----------------------------------------------------

        image_filename = ""
        image_url = ""

        if pipeline_mode == "full_pipeline":
            print("🎨 Agent 5 — Creating branded image...")
            image_path = design_agent.run(
                trend=top_trend,
                brand=full_brand,
                caption=caption,
            )

            # ----------------------------------------------------
            # IMAGE INFORMATION
            # ----------------------------------------------------
            if image_path:
                image_filename = os.path.basename(image_path)
                image_url = f"/images/{image_filename}"
        else:
            print("⏭️ Skipping Design Agent (caption_only mode)...")



        # ----------------------------------------------------
        # RESPONSE
        # ----------------------------------------------------

        return {

            "success": True,

            "message":
                "AI content generated successfully",

            "client": full_brand,

            "analysis": analysis,

            "trend": top_trend,

            "caption": caption,

            "image": {

                "filename":
                    image_filename,

                "url":
                    image_url,
            },

            "settings": {

                "topic":
                    requested_topic,

                "platform":
                    platform,

                "contentType":
                    content_type,

                "tone":
                    requested_tone,
            },
        }


    except HTTPException:

        raise


    except Exception as error:

        print(
            "\n❌ Pipeline error:"
        )

        print(error)

        raise HTTPException(
            status_code=500,
            detail=str(error),
        )


# ============================================================
# SERVE GENERATED IMAGES
# ============================================================

@app.get("/images/{filename}")
def get_image(
    filename: str
):

    """
    Serve a generated infographic image.
    """

    safe_filename = os.path.basename(
        filename
    )

    image_path = (
        Path(OUTPUT_DIR)
        / safe_filename
    )

    if not image_path.exists():

        raise HTTPException(
            status_code=404,
            detail="Image not found",
        )

    return FileResponse(
        path=str(image_path),
        media_type="image/png",
        filename=safe_filename,
    )


# ============================================================
# START SERVER
# ============================================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )