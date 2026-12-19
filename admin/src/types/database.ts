/**
 * Kiểu TypeScript khớp với doc/brotherhood_schema.sql.
 * Ghi chú: Cần sinh lại bằng Supabase CLI (`supabase gen types typescript --project-id <id>`)
 * khi kết nối trực tiếp tới project Supabase.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ContentStatus = 'draft' | 'published' | 'archived';
export type PostType = 'project' | 'event';
export type EventPhase = 'ongoing' | 'upcoming' | 'ended';
export type ContactChannelType =
  | 'email'
  | 'phone'
  | 'address'
  | 'zalo'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'website'
  | 'other';

export interface Database {
  public: {
    Tables: {
      media: {
        Row: {
          id: string;
          path: string;
          alt: string;
          width: number | null;
          height: number | null;
          size: number | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          path: string;
          alt?: string;
          width?: number | null;
          height?: number | null;
          size?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          path?: string;
          alt?: string;
          width?: number | null;
          height?: number | null;
          size?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          slug: string;
          title: string;
          summary: string | null;
          content: Json;
          cover_url: string | null;
          cover_alt: string | null;
          sort_order: number;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          summary?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          sort_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          summary?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          sort_order?: number;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          id: string;
          slug: string;
          title: string;
          summary: string | null;
          content: Json;
          cover_url: string | null;
          cover_alt: string | null;
          location: string | null;
          start_at: string;
          end_at: string;
          registration_url: string | null;
          status: ContentStatus;
          is_featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          summary?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          location?: string | null;
          start_at: string;
          end_at: string;
          registration_url?: string | null;
          status?: ContentStatus;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          summary?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          location?: string | null;
          start_at?: string;
          end_at?: string;
          registration_url?: string | null;
          status?: ContentStatus;
          is_featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      event_images: {
        Row: {
          event_id: string;
          media_id: string;
          sort_order: number;
        };
        Insert: {
          event_id: string;
          media_id: string;
          sort_order?: number;
        };
        Update: {
          event_id?: string;
          media_id?: string;
          sort_order?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'event_images_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'event_images_media_id_fkey';
            columns: ['media_id'];
            isOneToOne: false;
            referencedRelation: 'media';
            referencedColumns: ['id'];
          },
        ];
      };
      posts: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string | null;
          content: Json;
          cover_url: string | null;
          cover_alt: string | null;
          seo_title: string | null;
          seo_description: string | null;
          tags: string[];
          type: PostType;
          event_id: string | null;
          status: ContentStatus;
          published_at: string | null;
          author_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          excerpt?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          tags?: string[];
          type?: PostType;
          event_id?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          author_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          excerpt?: string | null;
          content?: Json;
          cover_url?: string | null;
          cover_alt?: string | null;
          seo_title?: string | null;
          seo_description?: string | null;
          tags?: string[];
          type?: PostType;
          event_id?: string | null;
          status?: ContentStatus;
          published_at?: string | null;
          author_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'posts_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      home_banner: {
        Row: {
          id: string;
          media_id: string | null;
          heading: string | null;
          subheading: string | null;
          link_url: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          media_id?: string | null;
          heading?: string | null;
          subheading?: string | null;
          link_url?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          media_id?: string | null;
          heading?: string | null;
          subheading?: string | null;
          link_url?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'home_banner_media_id_fkey';
            columns: ['media_id'];
            isOneToOne: false;
            referencedRelation: 'media';
            referencedColumns: ['id'];
          },
        ];
      };
      contact_channels: {
        Row: {
          id: string;
          type: ContactChannelType;
          label: string;
          value: string;
          url: string | null;
          is_visible: boolean;
          sort_order: number;
        };
        Insert: {
          id?: string;
          type: ContactChannelType;
          label: string;
          value: string;
          url?: string | null;
          is_visible?: boolean;
          sort_order?: number;
        };
        Update: {
          id?: string;
          type?: ContactChannelType;
          label?: string;
          value?: string;
          url?: string | null;
          is_visible?: boolean;
          sort_order?: number;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      events_with_phase: {
        Row: {
          id: string;
          slug: string;
          title: string;
          summary: string | null;
          content: Json;
          cover_url: string | null;
          cover_alt: string | null;
          location: string | null;
          start_at: string;
          end_at: string;
          registration_url: string | null;
          status: ContentStatus;
          is_featured: boolean;
          created_at: string;
          updated_at: string;
          phase: EventPhase;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: {
      content_status: ContentStatus;
      post_type: PostType;
      contact_channel_type: ContactChannelType;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
