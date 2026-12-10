use serde::{Deserialize, Serialize};

use super::NoteSummary;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct YoutubeItem {
    pub id: i64,
    pub note_id: i64,
    pub url: String,    
    pub title: Option<String>,
    pub thumbnail_url: Option<String>,
    pub position: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct YoutubeNote {
    pub note: NoteSummary,
    pub items: Vec<YoutubeItem>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddYoutubeInput {
    pub note_id: i64,
    pub url: String,
    pub title: Option<String>,
    pub thumbnail_url: Option<String>,
}
