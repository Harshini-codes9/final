"""
Agent 4 — Content Agent

Generates AI-powered social media content using:
- User-selected topic
- Company profile from signup
- Platform
- Content type
- User-selected tone
- Detected trends as supporting context

IMPORTANT:
The user's topic is the PRIMARY subject.
Detected trends are used only as inspiration/context.
"""

from google import genai

from config import (
    GEMINI_API_KEY,
    GEMINI_MODEL,
    CAPTION_MIN_WORDS,
    CAPTION_MAX_WORDS,
)


class ContentAgent:
    """
    Agent 4 — AI Content Generator.

    Generates content specifically for the user's requested topic
    while adapting the content to the company's profile.
    """

    def __init__(self):

        if not GEMINI_API_KEY:
            raise ValueError(
                "GEMINI_API_KEY is not set. "
                "Create a .env file with GEMINI_API_KEY=your_key"
            )

        self.client = genai.Client(
            api_key=GEMINI_API_KEY
        )

    # ============================================================
    # GENERATE CONTENT
    # ============================================================

    def run(
        self,
        trend: dict,
        brand: dict,
        content_topic: str = "",
        platform: str = "LinkedIn",
        content_type: str = "Social Post",
        requested_tone: str = "",
    ) -> str:
        """
        Generate AI social media content.

        Parameters
        ----------
        trend:
            Trend detected by AnalystAgent.
            Used only as supporting context.

        brand:
            Complete company profile from ClientProfileAgent.

        content_topic:
            Topic entered/selected by the user.
            THIS IS THE PRIMARY CONTENT SUBJECT.

        platform:
            Selected social media platform.

        content_type:
            Social Post / Caption / Educational / Promotional.

        requested_tone:
            Tone selected by the user.

        Returns
        -------
        str
            AI-generated social media content.
        """

        # --------------------------------------------------------
        # USER TOPIC
        # --------------------------------------------------------

        requested_topic = (
            content_topic.strip()
            if content_topic
            else ""
        )

        # If the user did not provide a topic,
        # fall back to the detected trend.
        if not requested_topic:

            requested_topic = (
                trend.get("label", "")
                if isinstance(trend, dict)
                else str(trend)
            )

        # --------------------------------------------------------
        # TONE
        # --------------------------------------------------------

        tone = (
            requested_tone.strip()
            if requested_tone
            else brand.get(
                "tone",
                "Professional"
            )
        )

        # --------------------------------------------------------
        # BUILD PROMPT
        # --------------------------------------------------------

        prompt = self._build_prompt(
            trend=trend,
            brand=brand,
            content_topic=requested_topic,
            platform=platform,
            content_type=content_type,
            tone=tone,
        )

        # --------------------------------------------------------
        # GEMINI
        # --------------------------------------------------------

        response = self.client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )

        if not response or not response.text:
            raise ValueError(
                "Gemini returned an empty response."
            )

        return response.text.strip()

    # ============================================================
    # PROMPT ENGINEERING
    # ============================================================

    def _build_prompt(
        self,
        trend: dict,
        brand: dict,
        content_topic: str,
        platform: str,
        content_type: str,
        tone: str,
    ) -> str:

        # --------------------------------------------------------
        # BRAND INFORMATION
        # --------------------------------------------------------

        company_name = brand.get(
            "name",
            "the company"
        )

        industry = brand.get(
            "industry",
            "business"
        )

        description = brand.get(
            "description",
            ""
        )

        audience = brand.get(
            "audience",
            "the target audience"
        )

        products = brand.get(
            "products",
            ""
        )

        brand_voice = brand.get(
            "brand_voice",
            tone
        )

        tagline = brand.get(
            "tagline",
            ""
        )

        website = brand.get(
            "website",
            ""
        )

        linkedin_handle = brand.get(
            "linkedin_handle",
            ""
        )

        brand_keywords = brand.get(
            "keywords",
            []
        )

        if isinstance(brand_keywords, list):
            brand_keywords = ", ".join(
                str(keyword)
                for keyword in brand_keywords
            )

        # --------------------------------------------------------
        # TREND INFORMATION
        # --------------------------------------------------------

        trend_label = ""

        trend_keywords = ""

        trend_samples = ""

        if isinstance(trend, dict):

            trend_label = trend.get(
                "label",
                ""
            )

            keywords = trend.get(
                "keywords",
                []
            )

            if isinstance(keywords, list):

                trend_keywords = ", ".join(
                    str(keyword)
                    for keyword in keywords[:5]
                )

            samples = trend.get(
                "sample_posts",
                []
            )

            if isinstance(samples, list):

                trend_samples = "\n".join(
                    f"- {post}"
                    for post in samples[:3]
                )

        # --------------------------------------------------------
        # PLATFORM-SPECIFIC INSTRUCTIONS
        # --------------------------------------------------------

        platform_instructions = {

            "LinkedIn": """
Write in a professional but human LinkedIn style.
Use a strong opening hook.
Focus on useful insights and professional value.
Encourage discussion through a thoughtful CTA.
""",

            "Instagram": """
Write in an engaging Instagram style.
Keep paragraphs short and visually readable.
Use a conversational hook.
Use relevant hashtags.
Encourage saves, shares, comments, or follows.
""",

            "Facebook": """
Write in a friendly and accessible social media style.
Make the content easy to read.
Encourage comments and discussion.
""",

            "X / Twitter": """
Write concise, punchy social media content.
Prioritize one strong idea.
Avoid unnecessary filler.
Keep it suitable for X/Twitter.
""",

            "YouTube": """
Write content suitable for a YouTube post or description.
Create a strong hook and clearly explain the value
of the topic to viewers.
""",
        }

        platform_instruction = platform_instructions.get(
            platform,
            """
Write naturally for the selected social media platform.
Keep the content engaging and easy to understand.
"""
        )

        # --------------------------------------------------------
        # CONTENT TYPE INSTRUCTIONS
        # --------------------------------------------------------

        content_type_instructions = {

            "Social Post": """
Create a complete social media post with:
- Hook
- Main message
- Useful insights
- Takeaway
- Call-to-action
""",

            "Caption": """
Create a concise but engaging social media caption.
Keep it easy to read and focused on the topic.
""",

            "Educational": """
Create educational content.
Explain the topic clearly.
Provide practical insights or examples.
Make the reader learn something useful.
""",

            "Promotional": """
Create persuasive promotional content.
Connect the topic naturally to the company's
products or services without sounding overly salesy.
End with a clear CTA.
""",
        }

        content_instruction = content_type_instructions.get(
            content_type,
            """
Create useful, engaging social media content
appropriate for the selected content type.
"""
        )

        # --------------------------------------------------------
        # FINAL PROMPT
        # --------------------------------------------------------

        return f"""
You are SAAMI, an AI social media content strategist.

Your job is to create ORIGINAL social media content
for a real company using the company's signup/profile
information.

============================================================
MOST IMPORTANT RULE
============================================================

The USER'S REQUESTED TOPIC is the PRIMARY SUBJECT.

USER REQUESTED TOPIC:
"{content_topic}"

You MUST write about this exact topic.

DO NOT replace the user's topic with the detected trend.

DO NOT make the detected trend the main subject.

The detected trend is ONLY supporting context that can
help make the content more relevant or current.

If there is any conflict between the user's topic
and the detected trend, ALWAYS prioritize the user's topic.

============================================================
COMPANY PROFILE
============================================================

Company:
{company_name}

Industry:
{industry}

Company Description:
{description}

Target Audience:
{audience}

Products / Services:
{products}

Brand Voice:
{brand_voice}

Company Tagline:
{tagline}

Website:
{website}

LinkedIn Handle:
{linkedin_handle}

Company Keywords:
{brand_keywords}

============================================================
USER CONTENT SETTINGS
============================================================

Topic:
{content_topic}

Platform:
{platform}

Content Type:
{content_type}

Tone:
{tone}

============================================================
TREND CONTEXT
============================================================

Detected Trend:
{trend_label}

Trend Keywords:
{trend_keywords}

Reference Posts:
{trend_samples}

IMPORTANT:
Use the trend information ONLY as inspiration.

Never copy reference posts.

Never change the requested topic because of the trend.

============================================================
PLATFORM INSTRUCTIONS
============================================================

{platform_instruction}

============================================================
CONTENT TYPE INSTRUCTIONS
============================================================

{content_instruction}

============================================================
CONTENT REQUIREMENTS
============================================================

1. The content MUST clearly discuss:
   "{content_topic}"

2. Tailor the content to:
   - {company_name}
   - {industry}
   - {audience}

3. Use the company's products/services naturally
   when relevant.

4. Match the requested tone:
   {tone}

5. Match the platform:
   {platform}

6. Follow the selected content type:
   {content_type}

7. Do NOT invent company information.

8. Do NOT copy the reference posts.

9. Avoid generic filler such as:
   "In today's fast-paced world"

10. Make the content sound natural and human.

11. Provide useful information rather than simply
    repeating the topic.

12. Include a clear CTA when appropriate.

13. For LinkedIn, structure the post with:
    Hook → Insights → Takeaway → CTA.

14. Keep the final response between
    {CAPTION_MIN_WORDS} and {CAPTION_MAX_WORDS}
    words when possible.

============================================================
FINAL TASK
============================================================

Generate the final {content_type} for {platform}.

The content MUST be primarily about:

"{content_topic}"

Write the final content now.
"""