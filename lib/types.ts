export interface Media {
  id?: string;
  caption?: string;
  media_type?: string;
  media_product_type?: string;
  permalink?: string;
  timestamp?: string;
  like_count?: number;
  comments_count?: number;
}

export interface MyReel extends Media {
  views?: number;
  reach?: number;
  saved?: number;
  shares?: number;
}

export interface Profile {
  username: string;
  followers_count: number;
  media_count: number;
}

export interface ViralReel {
  username: string;
  followers: number;
  permalink: string;
  caption: string;
  timestamp: string;
  likes: number;
  comments: number;
  engagementRate: number;
  viralMultiple: number;
}
