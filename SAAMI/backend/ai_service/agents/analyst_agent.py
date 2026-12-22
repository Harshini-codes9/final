"""
Agent 3 — Analyst Agent
Cleans posts with NLP, clusters them into topics, and ranks the top trends
by weighted engagement score. Returns the top 3 trending topics.
"""

import re
import json
import os
import warnings

warnings.filterwarnings("ignore")

import nltk
import numpy as np

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans

from config import NUM_CLUSTERS, TOP_TRENDS


# ============================================================
# NLTK DOWNLOADS
# ============================================================

def _ensure_nltk():
    for pkg, kind in [
        ("punkt", "tokenizers"),
        ("punkt_tab", "tokenizers"),
        ("stopwords", "corpora"),
        ("wordnet", "corpora"),
        ("omw-1.4", "corpora"),
    ]:
        try:
            nltk.data.find(f"{kind}/{pkg}")
        except LookupError:
            nltk.download(pkg, quiet=True)


_ensure_nltk()


from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import word_tokenize


STOP_WORDS = set(stopwords.words("english"))
LEMMATIZER = WordNetLemmatizer()


# ============================================================
# ANALYST AGENT
# ============================================================

class AnalystAgent:
    """
    Agent 3 — NLP + ML trend analysis.

    Steps:
        1. Clean text using NLP
        2. Convert text into TF-IDF vectors
        3. Cluster posts using KMeans
        4. Extract important keywords from each cluster
        5. Calculate engagement scores
        6. Rank the top trends
    """

    def __init__(self):

        self.vectorizer = TfidfVectorizer(
            max_features=500,
            ngram_range=(1, 2)
        )

        self.kmeans = KMeans(
            n_clusters=NUM_CLUSTERS,
            random_state=42,
            n_init=10
        )


    # ========================================================
    # MAIN RUN METHOD
    # ========================================================

    def run(self, posts: list[dict]) -> dict:
        """
        Main entry point.

        Returns:

        {
            "top_trends": [...],
            "all_clusters": [...],
            "posts": [...]
        }
        """

        # ----------------------------------------------------
        # STEP 1 — CLEAN POSTS
        # ----------------------------------------------------

        cleaned = self._clean_posts(posts)


        # ----------------------------------------------------
        # STEP 2 — CLUSTER POSTS
        # ----------------------------------------------------

        clustered = self._cluster(cleaned)


        # ----------------------------------------------------
        # STEP 3 — RANK TRENDS
        # ----------------------------------------------------

        trends = self._rank_trends(clustered)


        # ----------------------------------------------------
        # FINAL RESULT
        # ----------------------------------------------------

        return {
            "top_trends": trends[:TOP_TRENDS],
            "all_clusters": trends,
            "posts": clustered,
        }


    # ========================================================
    # STEP 1 — NLP CLEANING
    # ========================================================

    def _clean_text(self, text: str) -> str:

        # Make sure text is a string

        if text is None:
            return ""

        text = str(text)


        # Convert to lowercase

        text = text.lower()


        # Remove URLs

        text = re.sub(
            r"http\S+|www\S+",
            "",
            text
        )


        # Remove mentions

        text = re.sub(
            r"@\w+",
            "",
            text
        )


        # Remove hashtags

        text = re.sub(
            r"#\w+",
            "",
            text
        )


        # Keep only alphabetic characters

        text = re.sub(
            r"[^a-z\s]",
            "",
            text
        )


        # Tokenize

        tokens = word_tokenize(text)


        # Remove stopwords and short words
        # + apply lemmatization

        tokens = [
            LEMMATIZER.lemmatize(token)
            for token in tokens
            if token not in STOP_WORDS
            and len(token) > 2
        ]


        return " ".join(tokens)


    # ========================================================
    # CLEAN ALL POSTS
    # ========================================================

    def _clean_posts(self, posts: list[dict]) -> list[dict]:

        cleaned = []


        for post in posts:

            # Copy original post
            p = post.copy()


            # Create cleaned text

            p["clean_text"] = self._clean_text(
                p.get("text", "")
            )


            cleaned.append(p)


        return cleaned


    # ========================================================
    # STEP 2 — CLUSTER POSTS
    # ========================================================

    def _cluster(self, posts: list[dict]) -> list[dict]:

        # ----------------------------------------------------
        # SAFETY CHECK
        # ----------------------------------------------------

        if not posts:
            return []


        # ----------------------------------------------------
        # GET CLEANED TEXT
        # ----------------------------------------------------

        texts = [
            p.get("clean_text", "")
            for p in posts
        ]


        # ----------------------------------------------------
        # HANDLE EMPTY TEXT
        # ----------------------------------------------------

        # If some posts become completely empty after
        # cleaning, give them a placeholder.

        texts = [
            text if text.strip() else "content"
            for text in texts
        ]


        # ----------------------------------------------------
        # TF-IDF
        # ----------------------------------------------------

        X = self.vectorizer.fit_transform(texts)


        # ----------------------------------------------------
        # NUMBER OF CLUSTERS
        # ----------------------------------------------------

        n_clusters = min(
            NUM_CLUSTERS,
            len(posts)
        )


        # KMeans requires at least 1 cluster

        if n_clusters < 1:
            return posts


        # ----------------------------------------------------
        # KMEANS
        # ----------------------------------------------------

        self.kmeans = KMeans(
            n_clusters=n_clusters,
            random_state=42,
            n_init=10
        )


        # Generate cluster labels

        labels = self.kmeans.fit_predict(X)


        # ----------------------------------------------------
        # FEATURE NAMES
        # ----------------------------------------------------

        feature_names = (
            self.vectorizer
            .get_feature_names_out()
        )


        # ----------------------------------------------------
        # FIND TOP KEYWORDS FOR EACH CLUSTER
        #
        # IMPORTANT:
        #
        # We DO NOT use:
        #
        # self.kmeans.cluster_centers_
        #
        # Instead, we calculate the average TF-IDF
        # score of each word among posts belonging
        # to that cluster.
        # ----------------------------------------------------

        cluster_keywords = {}


        for cluster_id in range(n_clusters):

            # Find posts belonging to this cluster

            cluster_indices = [
                index
                for index, label in enumerate(labels)
                if int(label) == cluster_id
            ]


            # No posts in cluster

            if not cluster_indices:

                cluster_keywords[cluster_id] = []

                continue


            # Get TF-IDF rows belonging to cluster

            cluster_matrix = X[
                cluster_indices
            ]


            # Calculate average TF-IDF score
            # for every feature

            mean_scores = (
                cluster_matrix
                .mean(axis=0)
                .A1
            )


            # Sort features from highest
            # TF-IDF score to lowest

            top_indices = (
                mean_scores
                .argsort()[::-1][:5]
            )


            # Convert indexes into words

            keywords = [
                feature_names[index]
                for index in top_indices
            ]


            cluster_keywords[
                cluster_id
            ] = keywords


        # ----------------------------------------------------
        # ATTACH CLUSTER DATA TO POSTS
        # ----------------------------------------------------

        for index, post in enumerate(posts):

            cluster_id = int(
                labels[index]
            )


            keywords = cluster_keywords.get(
                cluster_id,
                []
            )


            # Cluster ID

            post["cluster_id"] = cluster_id


            # Human-readable cluster label

            if keywords:

                post["cluster_label"] = (
                    " · ".join(
                        keywords[:3]
                    )
                )

            else:

                post["cluster_label"] = (
                    f"Trend {cluster_id + 1}"
                )


            # Full keyword list

            post["cluster_keywords"] = (
                keywords
            )


        return posts


    # ========================================================
    # STEP 3 — SCORE & RANK TRENDS
    # ========================================================

    def _rank_trends(
        self,
        posts: list[dict]
    ) -> list[dict]:

        from collections import defaultdict


        # ----------------------------------------------------
        # CREATE CLUSTER DATA
        # ----------------------------------------------------

        cluster_data = defaultdict(
            lambda: {
                "posts": [],
                "total_score": 0
            }
        )


        # ----------------------------------------------------
        # GROUP POSTS BY CLUSTER
        # ----------------------------------------------------

        for post in posts:

            cluster_id = post[
                "cluster_id"
            ]


            cluster_data[
                cluster_id
            ][
                "posts"
            ].append(post)


            # Get engagement score

            engagement_score = post.get(
                "engagement_score",
                0
            )


            # Make sure engagement is numeric

            try:

                engagement_score = float(
                    engagement_score
                )

            except (
                ValueError,
                TypeError
            ):

                engagement_score = 0


            cluster_data[
                cluster_id
            ][
                "total_score"
            ] += engagement_score


            # Save label

            cluster_data[
                cluster_id
            ][
                "label"
            ] = post.get(
                "cluster_label",
                f"Trend {cluster_id + 1}"
            )


            # Save keywords

            cluster_data[
                cluster_id
            ][
                "keywords"
            ] = post.get(
                "cluster_keywords",
                []
            )


        # ----------------------------------------------------
        # CREATE TREND SUMMARIES
        # ----------------------------------------------------

        ranked = []


        for cluster_id, data in cluster_data.items():

            cluster_posts = data[
                "posts"
            ]


            # Avoid division by zero

            if not cluster_posts:
                continue


            # Total engagement

            total_score = data[
                "total_score"
            ]


            # Average engagement

            avg_score = (
                total_score
                / len(cluster_posts)
            )


            # ------------------------------------------------
            # GET TOP POSTS
            # ------------------------------------------------

            top_posts = sorted(
                cluster_posts,
                key=lambda post: post.get(
                    "engagement_score",
                    0
                ),
                reverse=True
            )[:3]


            # ------------------------------------------------
            # BUILD TREND OBJECT
            # ------------------------------------------------

            ranked.append({

                "rank": 0,

                "cluster_id": int(
                    cluster_id
                ),

                "label": data.get(
                    "label",
                    f"Trend {cluster_id + 1}"
                ),

                "keywords": data.get(
                    "keywords",
                    []
                ),

                "total_score": int(
                    total_score
                ),

                "avg_score": int(
                    avg_score
                ),

                "post_count": len(
                    cluster_posts
                ),

                "sample_posts": [
                    post.get(
                        "text",
                        ""
                    )
                    for post in top_posts
                ],
            })


        # ----------------------------------------------------
        # SORT BY TOTAL ENGAGEMENT
        # ----------------------------------------------------

        ranked.sort(
            key=lambda trend: trend[
                "total_score"
            ],
            reverse=True
        )


        # ----------------------------------------------------
        # ASSIGN RANKS
        # ----------------------------------------------------

        for index, trend in enumerate(
            ranked
        ):

            trend["rank"] = (
                index + 1
            )


        return ranked