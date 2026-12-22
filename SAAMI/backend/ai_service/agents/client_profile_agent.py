"""
Agent 1 — Client Profile Agent

Reads client/company branding and business information directly
from the SAAMI MongoDB database.

MongoDB is the single source of truth for client profiles.
"""

from typing import Optional

from pymongo import MongoClient
from bson import ObjectId

from config import (
    MONGODB_URI,
    MONGODB_DB_NAME,
)


class ClientProfileAgent:
    """
    Manages client/company profiles stored in MongoDB.

    Collection:
        companies

    Each company belongs to a user through:
        userId
    """

    def __init__(self):

        if not MONGODB_URI:
            raise ValueError(
                "MONGODB_URI is not configured. "
                "Make sure the backend .env contains MONGODB_URI."
            )

        self.mongo_client = MongoClient(MONGODB_URI)

        self.db = self.mongo_client[MONGODB_DB_NAME]

        self.collection = self.db["companies"]

    # ============================================================
    # INTERNAL METHODS
    # ============================================================

    def _format_company(self, company: dict) -> dict:
        """
        Convert MongoDB company document into the format
        expected by the AI agents.
        """

        company_id = str(company["_id"])

        industry = company.get("industry", "")
        audience = company.get("audience", "")
        tone = company.get("tone", "")
        products = company.get("products", "")
        platforms = company.get("platforms", [])
        description = company.get("description", "")

        # --------------------------------------------------------
        # BUILD KEYWORDS
        # --------------------------------------------------------

        keywords = []

        for value in [
            industry,
            audience,
            products,
        ]:

            if value:

                keywords.extend(
                    word.strip()
                    for word in value.split(",")
                    if word.strip()
                )

        # Remove duplicates
        keywords = list(dict.fromkeys(keywords))

        # If MongoDB already has custom keywords, use them too
        existing_keywords = company.get("keywords", [])

        if isinstance(existing_keywords, list):
            keywords.extend(existing_keywords)

        keywords = list(dict.fromkeys(keywords))

        # --------------------------------------------------------
        # FORMATTED COMPANY
        # --------------------------------------------------------

        return {

            # MongoDB ID
            "id": company_id,

            # ====================================================
            # COMPANY INFORMATION
            # ====================================================

            "name": company.get("name", ""),

            "industry": industry,

            "description": description,

            "audience": audience,

            "tone": tone,

            "products": products,

            "platforms": platforms,

            # ====================================================
            # BRAND INFORMATION
            # ====================================================

            "tagline": company.get(
                "tagline",
                description
            ),

            "website": company.get(
                "website",
                ""
            ),

            "linkedin_handle": company.get(
                "linkedin_handle",
                ""
            ),

            "brand_voice": company.get(
                "brand_voice",
                tone
            ),

            # ====================================================
            # DESIGN DEFAULTS
            # ====================================================

            "primary_color": company.get(
                "primary_color",
                "#6C5CE7"
            ),

            "secondary_color": company.get(
                "secondary_color",
                "#F5F3FF"
            ),

            "accent_color": company.get(
                "accent_color",
                "#D946EF"
            ),

            "text_color": company.get(
                "text_color",
                "#24213D"
            ),

            "logo_path": company.get(
                "logo_path",
                ""
            ),

            # ====================================================
            # KEYWORDS
            # ====================================================

            "keywords": keywords,
        }

    # ============================================================
    # PUBLIC METHODS
    # ============================================================

    def get_all_clients(self) -> list[dict]:
        """
        Return all companies from MongoDB.
        """

        companies = list(
            self.collection
            .find({})
            .sort(
                "createdAt",
                -1
            )
        )

        return [
            self._format_company(company)
            for company in companies
        ]

    # ------------------------------------------------------------

    def get_client(
        self,
        client_id: str
    ) -> Optional[dict]:
        """
        Fetch one company by MongoDB ObjectId.
        """

        if not ObjectId.is_valid(client_id):
            return None

        company = self.collection.find_one(
            {
                "_id": ObjectId(client_id)
            }
        )

        if not company:
            return None

        return self._format_company(company)

    # ------------------------------------------------------------

    def get_client_names(
        self
    ) -> list[tuple[str, str]]:
        """
        Return:

            [(company_id, company_name), ...]
        """

        clients = self.get_all_clients()

        return [
            (
                client["id"],
                client["name"]
            )
            for client in clients
        ]

    # ------------------------------------------------------------

    def get_brand_context(
        self,
        client_id: str
    ) -> dict:
        """
        Return COMPLETE company context required by
        the ContentAgent and DesignAgent.

        IMPORTANT:
        This includes the actual information provided by
        the user during signup/onboarding.
        """

        client = self.get_client(client_id)

        if not client:
            raise ValueError(
                f"Client '{client_id}' not found in MongoDB."
            )

        return {

            # ====================================================
            # CORE COMPANY INFORMATION
            # ====================================================

            "name": client.get(
                "name",
                ""
            ),

            "industry": client.get(
                "industry",
                ""
            ),

            "description": client.get(
                "description",
                ""
            ),

            "audience": client.get(
                "audience",
                ""
            ),

            "tone": client.get(
                "tone",
                ""
            ),

            "products": client.get(
                "products",
                ""
            ),

            "platforms": client.get(
                "platforms",
                []
            ),

            # ====================================================
            # BRAND INFORMATION
            # ====================================================

            "tagline": client.get(
                "tagline",
                ""
            ),

            "website": client.get(
                "website",
                ""
            ),

            "linkedin_handle": client.get(
                "linkedin_handle",
                ""
            ),

            "brand_voice": client.get(
                "brand_voice",
                ""
            ),

            # ====================================================
            # DESIGN INFORMATION
            # ====================================================

            "primary_color": client.get(
                "primary_color",
                "#6C5CE7"
            ),

            "secondary_color": client.get(
                "secondary_color",
                "#F5F3FF"
            ),

            "accent_color": client.get(
                "accent_color",
                "#D946EF"
            ),

            "text_color": client.get(
                "text_color",
                "#24213D"
            ),

            "logo_path": client.get(
                "logo_path",
                ""
            ),

            # ====================================================
            # KEYWORDS
            # ====================================================

            "keywords": client.get(
                "keywords",
                []
            ),
        }

    # ------------------------------------------------------------

    def add_client(
        self,
        profile: dict
    ) -> bool:
        """
        Create a company profile in MongoDB.
        """

        if not profile.get("name"):
            return False

        existing = self.collection.find_one(
            {
                "name": profile["name"]
            }
        )

        if existing:
            return False

        document = {
            key: value
            for key, value in profile.items()
            if key != "id"
        }

        self.collection.insert_one(document)

        return True

    # ------------------------------------------------------------

    def update_client(
        self,
        client_id: str,
        fields: dict
    ) -> bool:
        """
        Update an existing MongoDB company.
        """

        if not ObjectId.is_valid(client_id):
            return False

        result = self.collection.update_one(
            {
                "_id": ObjectId(client_id)
            },
            {
                "$set": fields
            }
        )

        return result.matched_count > 0

    # ------------------------------------------------------------

    def delete_client(
        self,
        client_id: str
    ) -> bool:
        """
        Delete an existing company.
        """

        if not ObjectId.is_valid(client_id):
            return False

        result = self.collection.delete_one(
            {
                "_id": ObjectId(client_id)
            }
        )

        return result.deleted_count > 0

    # ============================================================
    # CLEANUP
    # ============================================================

    def close(self):
        """
        Close MongoDB connection.
        """

        self.mongo_client.close()