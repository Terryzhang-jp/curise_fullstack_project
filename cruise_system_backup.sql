--
-- PostgreSQL database dump
--

-- Dumped from database version 14.15 (Homebrew)
-- Dumped by pg_dump version 14.15 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    code character varying(50),
    description text,
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.categories_id_seq OWNER TO postgres;

--
-- Name: categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;


--
-- Name: companies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.companies (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    country_id integer,
    contact character varying(100),
    email character varying(100),
    phone character varying(20),
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.companies OWNER TO postgres;

--
-- Name: companies_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.companies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.companies_id_seq OWNER TO postgres;

--
-- Name: companies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.companies_id_seq OWNED BY public.companies.id;


--
-- Name: countries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.countries (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    code character varying(3) NOT NULL,
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.countries OWNER TO postgres;

--
-- Name: countries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.countries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.countries_id_seq OWNER TO postgres;

--
-- Name: countries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.countries_id_seq OWNED BY public.countries.id;


--
-- Name: deliveries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deliveries (
    id integer NOT NULL,
    order_id integer,
    delivery_no character varying(50) NOT NULL,
    delivery_date timestamp without time zone,
    status character varying(20),
    notes text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.deliveries OWNER TO postgres;

--
-- Name: deliveries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deliveries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.deliveries_id_seq OWNER TO postgres;

--
-- Name: deliveries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deliveries_id_seq OWNED BY public.deliveries.id;


--
-- Name: email_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_templates (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    subject character varying(200) NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.email_templates OWNER TO postgres;

--
-- Name: email_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.email_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.email_templates_id_seq OWNER TO postgres;

--
-- Name: email_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.email_templates_id_seq OWNED BY public.email_templates.id;


--
-- Name: inventories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.inventories (
    id integer NOT NULL,
    product_id integer,
    supplier_id integer,
    quantity numeric(10,2),
    unit_price numeric(10,2),
    status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.inventories OWNER TO postgres;

--
-- Name: inventories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.inventories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.inventories_id_seq OWNER TO postgres;

--
-- Name: inventories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.inventories_id_seq OWNED BY public.inventories.id;


--
-- Name: notification_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_history (
    id integer NOT NULL,
    supplier_id integer,
    category_id integer,
    subject character varying(255),
    content text,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.notification_history OWNER TO postgres;

--
-- Name: notification_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notification_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.notification_history_id_seq OWNER TO postgres;

--
-- Name: notification_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notification_history_id_seq OWNED BY public.notification_history.id;


--
-- Name: order_analyses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_analyses (
    id integer NOT NULL,
    upload_id integer,
    order_no character varying(50) NOT NULL,
    order_date timestamp without time zone,
    currency character varying(3),
    ship_code character varying(50),
    order_status character varying(20),
    delivery_date timestamp without time zone,
    supplier_info text,
    notes text,
    status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.order_analyses OWNER TO postgres;

--
-- Name: order_analyses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_analyses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_analyses_id_seq OWNER TO postgres;

--
-- Name: order_analyses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_analyses_id_seq OWNED BY public.order_analyses.id;


--
-- Name: order_analysis_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_analysis_items (
    id integer NOT NULL,
    analysis_id integer,
    product_code character varying(50),
    quantity numeric(10,2),
    unit character varying(20),
    unit_price numeric(10,2),
    description text,
    matched_product_id integer,
    category_id integer,
    status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.order_analysis_items OWNER TO postgres;

--
-- Name: order_analysis_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_analysis_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_analysis_items_id_seq OWNER TO postgres;

--
-- Name: order_analysis_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_analysis_items_id_seq OWNED BY public.order_analysis_items.id;


--
-- Name: order_assignments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_assignments (
    id integer NOT NULL,
    analysis_item_id integer,
    supplier_id integer,
    quantity numeric(10,2),
    unit_price numeric(10,2),
    total_price numeric(10,2),
    status character varying(20),
    notification_sent timestamp without time zone,
    notification_status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.order_assignments OWNER TO postgres;

--
-- Name: order_assignments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_assignments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_assignments_id_seq OWNER TO postgres;

--
-- Name: order_assignments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_assignments_id_seq OWNED BY public.order_assignments.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id integer NOT NULL,
    order_id integer,
    product_id integer,
    supplier_id integer,
    quantity numeric(10,2),
    price numeric(10,2),
    total numeric(10,2),
    status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: order_processing_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_processing_items (
    id integer NOT NULL,
    user_id integer,
    order_item_id integer,
    order_no character varying(50),
    ship_name character varying(100),
    product_id integer,
    product_name character varying(100),
    product_code character varying(50),
    supplier_name character varying(100),
    quantity numeric(10,2),
    price numeric(10,2),
    total numeric(10,2),
    status character varying(20),
    added_at timestamp without time zone,
    processed_at timestamp without time zone
);


ALTER TABLE public.order_processing_items OWNER TO postgres;

--
-- Name: order_processing_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_processing_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_processing_items_id_seq OWNER TO postgres;

--
-- Name: order_processing_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_processing_items_id_seq OWNED BY public.order_processing_items.id;


--
-- Name: order_uploads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_uploads (
    id integer NOT NULL,
    file_name character varying(255) NOT NULL,
    country_id integer,
    ship_id integer,
    upload_date timestamp without time zone,
    status character varying(20),
    error_message text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.order_uploads OWNER TO postgres;

--
-- Name: order_uploads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_uploads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.order_uploads_id_seq OWNER TO postgres;

--
-- Name: order_uploads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_uploads_id_seq OWNED BY public.order_uploads.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    order_no character varying(50) NOT NULL,
    ship_id integer,
    company_id integer,
    port_id integer,
    order_date timestamp without time zone NOT NULL,
    delivery_date timestamp without time zone,
    status character varying(20),
    total_amount numeric(10,2),
    notes text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: ports; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ports (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    country_id integer,
    location character varying(200),
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.ports OWNER TO postgres;

--
-- Name: ports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.ports_id_seq OWNER TO postgres;

--
-- Name: ports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ports_id_seq OWNED BY public.ports.id;


--
-- Name: product_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_history (
    id integer NOT NULL,
    product_id integer,
    name character varying(100) NOT NULL,
    code character varying(50),
    category_id integer,
    country_id integer,
    supplier_id integer,
    unit character varying(20),
    price numeric(10,2),
    effective_from timestamp without time zone,
    effective_to timestamp without time zone,
    status boolean,
    change_type character varying(20),
    changed_at timestamp without time zone,
    changed_by character varying(100)
);


ALTER TABLE public.product_history OWNER TO postgres;

--
-- Name: product_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.product_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.product_history_id_seq OWNER TO postgres;

--
-- Name: product_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.product_history_id_seq OWNED BY public.product_history.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    code character varying(50),
    country_id integer,
    category_id integer,
    unit character varying(20),
    price numeric(10,2),
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    supplier_id integer,
    effective_from timestamp without time zone,
    effective_to timestamp without time zone
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.products_id_seq OWNER TO postgres;

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: ships; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ships (
    id integer NOT NULL,
    name character varying,
    company_id integer,
    ship_type character varying(50),
    capacity integer NOT NULL,
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.ships OWNER TO postgres;

--
-- Name: ships_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ships_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.ships_id_seq OWNER TO postgres;

--
-- Name: ships_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ships_id_seq OWNED BY public.ships.id;


--
-- Name: supplier_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_categories (
    supplier_id integer NOT NULL,
    category_id integer NOT NULL,
    created_at timestamp without time zone
);


ALTER TABLE public.supplier_categories OWNER TO postgres;

--
-- Name: supplier_product_pricing; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.supplier_product_pricing (
    id integer NOT NULL,
    supplier_id integer,
    product_id integer,
    price numeric(10,2) NOT NULL,
    effective_from timestamp without time zone NOT NULL,
    effective_to timestamp without time zone,
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.supplier_product_pricing OWNER TO postgres;

--
-- Name: supplier_product_pricing_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.supplier_product_pricing_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.supplier_product_pricing_id_seq OWNER TO postgres;

--
-- Name: supplier_product_pricing_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.supplier_product_pricing_id_seq OWNED BY public.supplier_product_pricing.id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.suppliers (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    country_id integer,
    contact character varying(100),
    email character varying(100),
    phone character varying(20),
    status boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.suppliers OWNER TO postgres;

--
-- Name: suppliers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.suppliers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.suppliers_id_seq OWNER TO postgres;

--
-- Name: suppliers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.suppliers_id_seq OWNED BY public.suppliers.id;


--
-- Name: upload_order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.upload_order_items (
    id integer NOT NULL,
    order_id integer,
    product_code character varying(50),
    quantity numeric(10,2),
    unit character varying(20),
    unit_price numeric(10,2),
    description text,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.upload_order_items OWNER TO postgres;

--
-- Name: upload_order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.upload_order_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.upload_order_items_id_seq OWNER TO postgres;

--
-- Name: upload_order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.upload_order_items_id_seq OWNED BY public.upload_order_items.id;


--
-- Name: upload_orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.upload_orders (
    id integer NOT NULL,
    upload_id integer,
    order_no character varying(50) NOT NULL,
    order_date timestamp without time zone,
    currency character varying(3),
    ship_code character varying(50),
    delivery_date timestamp without time zone,
    supplier_info text,
    notes text,
    status character varying(20),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


ALTER TABLE public.upload_orders OWNER TO postgres;

--
-- Name: upload_orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.upload_orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.upload_orders_id_seq OWNER TO postgres;

--
-- Name: upload_orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.upload_orders_id_seq OWNED BY public.upload_orders.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(100) NOT NULL,
    hashed_password character varying(255) NOT NULL,
    full_name character varying(100),
    is_active boolean,
    is_superuser boolean,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    role character varying(20)
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);


--
-- Name: companies id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies ALTER COLUMN id SET DEFAULT nextval('public.companies_id_seq'::regclass);


--
-- Name: countries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries ALTER COLUMN id SET DEFAULT nextval('public.countries_id_seq'::regclass);


--
-- Name: deliveries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deliveries ALTER COLUMN id SET DEFAULT nextval('public.deliveries_id_seq'::regclass);


--
-- Name: email_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates ALTER COLUMN id SET DEFAULT nextval('public.email_templates_id_seq'::regclass);


--
-- Name: inventories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventories ALTER COLUMN id SET DEFAULT nextval('public.inventories_id_seq'::regclass);


--
-- Name: notification_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_history ALTER COLUMN id SET DEFAULT nextval('public.notification_history_id_seq'::regclass);


--
-- Name: order_analyses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analyses ALTER COLUMN id SET DEFAULT nextval('public.order_analyses_id_seq'::regclass);


--
-- Name: order_analysis_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analysis_items ALTER COLUMN id SET DEFAULT nextval('public.order_analysis_items_id_seq'::regclass);


--
-- Name: order_assignments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_assignments ALTER COLUMN id SET DEFAULT nextval('public.order_assignments_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: order_processing_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_processing_items ALTER COLUMN id SET DEFAULT nextval('public.order_processing_items_id_seq'::regclass);


--
-- Name: order_uploads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_uploads ALTER COLUMN id SET DEFAULT nextval('public.order_uploads_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: ports id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ports ALTER COLUMN id SET DEFAULT nextval('public.ports_id_seq'::regclass);


--
-- Name: product_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history ALTER COLUMN id SET DEFAULT nextval('public.product_history_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: ships id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ships ALTER COLUMN id SET DEFAULT nextval('public.ships_id_seq'::regclass);


--
-- Name: supplier_product_pricing id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_product_pricing ALTER COLUMN id SET DEFAULT nextval('public.supplier_product_pricing_id_seq'::regclass);


--
-- Name: suppliers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.suppliers ALTER COLUMN id SET DEFAULT nextval('public.suppliers_id_seq'::regclass);


--
-- Name: upload_order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_order_items ALTER COLUMN id SET DEFAULT nextval('public.upload_order_items_id_seq'::regclass);


--
-- Name: upload_orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_orders ALTER COLUMN id SET DEFAULT nextval('public.upload_orders_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.alembic_version (version_num) FROM stdin;
8128ab583ca9
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (id, name, code, description, status, created_at, updated_at) FROM stdin;
1	蔬菜	CN2000	水果	t	2025-02-06 06:25:52.663731	2025-02-06 06:25:52.663745
2	饮品	CN2001	饮料类	t	2025-02-06 06:55:34.966324	2025-02-06 06:55:34.966329
3	肉类	CN2002	肉类食品	t	2025-02-06 06:55:41.380276	2025-02-06 06:55:41.380281
4	蛋制品	CN2003	鸡蛋	t	2025-02-14 01:03:20.799783	2025-02-14 01:03:20.799787
5	测试类别	TEST	测试用类别	t	2025-02-27 11:03:45.368585	2025-02-27 11:03:45.368589
\.


--
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.companies (id, name, country_id, contact, email, phone, status, created_at, updated_at) FROM stdin;
1	阿里巴巴	2	阿里	123@gmail.com	123	t	2025-02-06 06:25:02.65366	2025-02-09 09:25:25.228699
2	松武	2	123	123@gmail.com	123	t	2025-02-14 01:02:02.360071	2025-02-14 01:02:02.360082
\.


--
-- Data for Name: countries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.countries (id, name, code, status, created_at, updated_at) FROM stdin;
1	中国	CHN	t	2025-01-30 09:12:22.773072	2025-01-30 09:12:22.773076
2	日本	JP	t	2025-02-06 06:17:05.868806	2025-02-06 06:17:05.868821
3	韩国	KOR	t	2025-02-06 06:56:41.850135	2025-02-06 06:56:41.850139
5	澳大利亚	AU	t	2025-02-14 01:01:16.892149	2025-02-14 01:01:16.892154
\.


--
-- Data for Name: deliveries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deliveries (id, order_id, delivery_no, delivery_date, status, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: email_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_templates (id, name, subject, content, created_at, updated_at) FROM stdin;
1	默认模版	Hello	Hello {supplier_name}	2025-02-27 15:48:09.290222+09	2025-02-27 18:46:05.760292+09
\.


--
-- Data for Name: inventories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.inventories (id, product_id, supplier_id, quantity, unit_price, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notification_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notification_history (id, supplier_id, category_id, subject, content, created_at) FROM stdin;
1	2	\N	新订单通知 - 测试供应商1	尊敬的测试供应商1：\r\n\r\n我们有新的订单需要您处理，详细信息请查看附件。\r\n\r\n谢谢！	2025-02-11 21:46:01.699086+09
2	1	\N	新订单通知 - 阿里	尊敬的阿里：\r\n\r\n我们有新的订单需要您处理，详细信息请查看附件。\r\n\r\n谢谢！	2025-02-11 21:46:05.962616+09
3	1	\N	新订单通知 - 阿里	尊敬的阿里：\r\n\r\n我们有新的订单需要您处理，详细信息请查看附件。\r\n\r\n谢谢！	2025-02-14 10:15:16.140121+09
4	2	\N	新订单通知 - 测试供应商1	尊敬的测试供应商1：\r\n\r\n我们有新的订单需要您处理，详细信息请查看附件。\r\n\r\n谢谢！	2025-02-14 10:15:43.571636+09
5	1	\N	新订单通知 - 阿里	尊敬的阿里：\r\n\r\n我们有新的订单需要您处理，详细信息请查看附件。\r\n\r\n谢谢！	2025-02-14 10:15:46.795367+09
\.


--
-- Data for Name: order_analyses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_analyses (id, upload_id, order_no, order_date, currency, ship_code, order_status, delivery_date, supplier_info, notes, status, created_at, updated_at) FROM stdin;
1	1	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:08.472417	2025-02-08 08:13:08.472418
2	1	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.474409	2025-02-08 08:13:08.47441
3	1	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.478279	2025-02-08 08:13:08.47828
4	1	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.47899	2025-02-08 08:13:08.478991
5	1	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:08.482243	2025-02-08 08:13:08.482243
6	1	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:08.484156	2025-02-08 08:13:08.484157
7	1	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:08.486827	2025-02-08 08:13:08.486828
8	1	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.488372	2025-02-08 08:13:08.488373
9	1	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.491465	2025-02-08 08:13:08.491466
10	1	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:08.493033	2025-02-08 08:13:08.493034
11	2	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:41.819949	2025-02-08 08:13:41.819953
12	2	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.821031	2025-02-08 08:13:41.821032
13	2	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.823855	2025-02-08 08:13:41.823857
14	2	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.825681	2025-02-08 08:13:41.825683
15	2	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:41.829577	2025-02-08 08:13:41.829579
16	2	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:41.832278	2025-02-08 08:13:41.832279
17	2	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:13:41.836009	2025-02-08 08:13:41.836011
18	2	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.837857	2025-02-08 08:13:41.837859
19	2	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.843107	2025-02-08 08:13:41.84311
20	2	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:13:41.846795	2025-02-08 08:13:41.846796
21	3	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:16:51.128037	2025-02-08 08:16:51.128038
22	3	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.129163	2025-02-08 08:16:51.129164
23	3	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.130368	2025-02-08 08:16:51.130371
24	3	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.131072	2025-02-08 08:16:51.131073
25	3	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:16:51.133456	2025-02-08 08:16:51.133457
26	3	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:16:51.13703	2025-02-08 08:16:51.137033
27	3	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:16:51.139031	2025-02-08 08:16:51.139033
28	3	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.14005	2025-02-08 08:16:51.140051
29	3	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.143694	2025-02-08 08:16:51.143695
30	3	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:16:51.145897	2025-02-08 08:16:51.145899
31	4	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:19:50.65608	2025-02-08 08:19:50.656082
32	4	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.657345	2025-02-08 08:19:50.657346
33	4	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.658836	2025-02-08 08:19:50.658838
34	4	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.659922	2025-02-08 08:19:50.659924
35	4	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:19:50.662062	2025-02-08 08:19:50.662064
36	4	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:19:50.66417	2025-02-08 08:19:50.664173
37	4	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:19:50.666217	2025-02-08 08:19:50.666219
38	4	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.6676	2025-02-08 08:19:50.667602
39	4	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.671021	2025-02-08 08:19:50.671022
40	4	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:19:50.672875	2025-02-08 08:19:50.672876
41	5	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:23:05.888352	2025-02-08 08:23:05.888355
42	5	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.889371	2025-02-08 08:23:05.889372
43	5	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.892422	2025-02-08 08:23:05.892424
44	5	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.893925	2025-02-08 08:23:05.893926
45	5	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:23:05.89779	2025-02-08 08:23:05.897791
46	5	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:23:05.900915	2025-02-08 08:23:05.900916
47	5	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:23:05.904028	2025-02-08 08:23:05.904029
48	5	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.905099	2025-02-08 08:23:05.9051
49	5	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.90927	2025-02-08 08:23:05.909271
50	5	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:23:05.91195	2025-02-08 08:23:05.911951
51	6	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:26:56.791451	2025-02-08 08:26:56.791452
52	6	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.792901	2025-02-08 08:26:56.792903
53	6	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.794677	2025-02-08 08:26:56.794678
54	6	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.795577	2025-02-08 08:26:56.795578
55	6	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:26:56.819455	2025-02-08 08:26:56.819459
56	6	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:26:56.822134	2025-02-08 08:26:56.822135
57	6	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:26:56.824614	2025-02-08 08:26:56.824615
58	6	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.825658	2025-02-08 08:26:56.825659
59	6	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.829131	2025-02-08 08:26:56.829132
60	6	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:26:56.831953	2025-02-08 08:26:56.831954
61	7	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:31:54.067513	2025-02-08 08:31:54.067523
62	7	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.069144	2025-02-08 08:31:54.069146
63	7	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.07076	2025-02-08 08:31:54.070763
64	7	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.071484	2025-02-08 08:31:54.071486
65	7	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:31:54.072983	2025-02-08 08:31:54.072984
66	7	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:31:54.075361	2025-02-08 08:31:54.075362
67	7	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:31:54.077064	2025-02-08 08:31:54.077065
68	7	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.078144	2025-02-08 08:31:54.078145
69	7	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.080987	2025-02-08 08:31:54.080988
70	7	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:31:54.082307	2025-02-08 08:31:54.082308
71	8	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:45:13.066156	2025-02-08 08:45:13.066158
72	8	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.067345	2025-02-08 08:45:13.067346
73	8	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.06932	2025-02-08 08:45:13.069323
74	8	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.070992	2025-02-08 08:45:13.070994
75	8	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:45:13.072756	2025-02-08 08:45:13.072757
76	8	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:45:13.075552	2025-02-08 08:45:13.075555
77	8	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-08 08:45:13.077771	2025-02-08 08:45:13.077772
78	8	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.078647	2025-02-08 08:45:13.078648
79	8	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.083054	2025-02-08 08:45:13.083056
80	8	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-08 08:45:13.085515	2025-02-08 08:45:13.085516
81	9	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:05:39.79495	2025-02-09 09:05:39.794951
82	9	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.796074	2025-02-09 09:05:39.796076
83	9	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.799032	2025-02-09 09:05:39.799033
84	9	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.799816	2025-02-09 09:05:39.799817
85	9	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:05:39.802609	2025-02-09 09:05:39.80261
86	9	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:05:39.804625	2025-02-09 09:05:39.804626
87	9	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:05:39.806538	2025-02-09 09:05:39.806539
88	9	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.807601	2025-02-09 09:05:39.807602
89	9	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.810691	2025-02-09 09:05:39.810693
90	9	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	\N	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:05:39.812434	2025-02-09 09:05:39.812435
\.


--
-- Data for Name: order_analysis_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_analysis_items (id, analysis_id, product_code, quantity, unit, unit_price, description, matched_product_id, category_id, status, created_at, updated_at) FROM stdin;
1	1		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:13:08.475016	2025-02-08 08:13:08.475018
2	2		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:13:08.478591	2025-02-08 08:13:08.478591
3	3		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:13:08.479273	2025-02-08 08:13:08.479274
4	4	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:13:08.482529	2025-02-08 08:13:08.48253
5	5	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:13:08.484696	2025-02-08 08:13:08.484697
6	5	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:13:08.484698	2025-02-08 08:13:08.484699
7	5	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:13:08.484699	2025-02-08 08:13:08.4847
8	5	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:13:08.484701	2025-02-08 08:13:08.484701
9	6	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:13:08.487658	2025-02-08 08:13:08.487659
10	7	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:13:08.488679	2025-02-08 08:13:08.48868
11	8	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:13:08.491787	2025-02-08 08:13:08.491788
12	8	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:13:08.491789	2025-02-08 08:13:08.49179
13	8	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:13:08.49179	2025-02-08 08:13:08.491791
14	8	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:13:08.491792	2025-02-08 08:13:08.491793
15	8	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:13:08.491793	2025-02-08 08:13:08.491794
16	8	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:13:08.491795	2025-02-08 08:13:08.491795
17	8	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:13:08.491796	2025-02-08 08:13:08.491797
18	8	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:13:08.491798	2025-02-08 08:13:08.491798
19	8	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:13:08.491799	2025-02-08 08:13:08.4918
20	9	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:13:08.493274	2025-02-08 08:13:08.493275
21	10	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:13:08.494382	2025-02-08 08:13:08.494383
22	10	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:13:08.494383	2025-02-08 08:13:08.494384
23	10	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:13:08.494385	2025-02-08 08:13:08.494386
24	11		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:13:41.821676	2025-02-08 08:13:41.821677
25	12		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:13:41.825022	2025-02-08 08:13:41.825024
26	13		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:13:41.826071	2025-02-08 08:13:41.826074
27	14	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:13:41.830132	2025-02-08 08:13:41.830133
28	15	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:13:41.832773	2025-02-08 08:13:41.832774
29	15	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:13:41.832775	2025-02-08 08:13:41.832776
30	15	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:13:41.832777	2025-02-08 08:13:41.832777
31	15	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:13:41.832778	2025-02-08 08:13:41.832779
32	16	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:13:41.836816	2025-02-08 08:13:41.836817
33	17	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:13:41.838234	2025-02-08 08:13:41.838235
34	18	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:13:41.844357	2025-02-08 08:13:41.84436
35	18	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:13:41.844361	2025-02-08 08:13:41.844362
36	18	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:13:41.844363	2025-02-08 08:13:41.844364
37	18	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:13:41.844365	2025-02-08 08:13:41.844366
38	18	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:13:41.844367	2025-02-08 08:13:41.844367
39	18	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:13:41.844368	2025-02-08 08:13:41.844369
40	18	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:13:41.84437	2025-02-08 08:13:41.844371
41	18	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:13:41.844371	2025-02-08 08:13:41.844372
42	18	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:13:41.844373	2025-02-08 08:13:41.844374
43	19	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:13:41.847316	2025-02-08 08:13:41.847317
44	20	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:13:41.849357	2025-02-08 08:13:41.849358
45	20	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:13:41.849359	2025-02-08 08:13:41.84936
46	20	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:13:41.849361	2025-02-08 08:13:41.849362
47	21		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:16:51.129492	2025-02-08 08:16:51.129495
48	22		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:16:51.130677	2025-02-08 08:16:51.130679
49	23		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:16:51.131712	2025-02-08 08:16:51.131714
50	24	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:16:51.134501	2025-02-08 08:16:51.134502
51	25	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:16:51.137553	2025-02-08 08:16:51.137556
52	25	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:16:51.137558	2025-02-08 08:16:51.137559
53	25	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:16:51.13756	2025-02-08 08:16:51.137561
54	25	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:16:51.137562	2025-02-08 08:16:51.137563
55	26	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:16:51.139413	2025-02-08 08:16:51.139415
56	27	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:16:51.140352	2025-02-08 08:16:51.140353
57	28	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:16:51.144215	2025-02-08 08:16:51.144217
58	28	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:16:51.144218	2025-02-08 08:16:51.144218
59	28	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:16:51.144219	2025-02-08 08:16:51.14422
60	28	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:16:51.144221	2025-02-08 08:16:51.144221
61	28	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:16:51.144222	2025-02-08 08:16:51.144223
62	28	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:16:51.144224	2025-02-08 08:16:51.144224
63	28	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:16:51.144225	2025-02-08 08:16:51.144226
64	28	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:16:51.144226	2025-02-08 08:16:51.144227
65	28	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:16:51.144228	2025-02-08 08:16:51.144228
66	29	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:16:51.146179	2025-02-08 08:16:51.14618
67	30	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:16:51.147188	2025-02-08 08:16:51.147189
68	30	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:16:51.14719	2025-02-08 08:16:51.147191
69	30	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:16:51.147192	2025-02-08 08:16:51.147192
70	31		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:19:50.657898	2025-02-08 08:19:50.657901
71	32		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:19:50.659325	2025-02-08 08:19:50.659326
72	33		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:19:50.660348	2025-02-08 08:19:50.660349
73	34	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:19:50.662419	2025-02-08 08:19:50.66242
74	35	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:19:50.664723	2025-02-08 08:19:50.664724
75	35	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:19:50.664726	2025-02-08 08:19:50.664727
76	35	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:19:50.664728	2025-02-08 08:19:50.664729
77	35	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:19:50.66473	2025-02-08 08:19:50.66473
78	36	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:19:50.666698	2025-02-08 08:19:50.666699
79	37	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:19:50.668011	2025-02-08 08:19:50.668012
80	38	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:19:50.671389	2025-02-08 08:19:50.67139
81	38	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:19:50.671391	2025-02-08 08:19:50.671392
82	38	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:19:50.671393	2025-02-08 08:19:50.671393
83	38	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:19:50.671394	2025-02-08 08:19:50.671395
84	38	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:19:50.671396	2025-02-08 08:19:50.671397
85	38	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:19:50.671398	2025-02-08 08:19:50.671399
86	38	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:19:50.6714	2025-02-08 08:19:50.6714
87	38	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:19:50.671401	2025-02-08 08:19:50.671402
88	38	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:19:50.671403	2025-02-08 08:19:50.671404
89	39	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:19:50.673203	2025-02-08 08:19:50.673204
90	40	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:19:50.67443	2025-02-08 08:19:50.674431
91	40	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:19:50.674432	2025-02-08 08:19:50.674433
92	40	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:19:50.674434	2025-02-08 08:19:50.674435
93	41		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:23:05.890272	2025-02-08 08:23:05.890274
94	42		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:23:05.893391	2025-02-08 08:23:05.893393
95	43		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:23:05.894279	2025-02-08 08:23:05.894279
96	44	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:23:05.898387	2025-02-08 08:23:05.898388
97	45	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:23:05.901726	2025-02-08 08:23:05.901727
98	45	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:23:05.901729	2025-02-08 08:23:05.901729
99	45	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:23:05.90173	2025-02-08 08:23:05.901731
100	45	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:23:05.901732	2025-02-08 08:23:05.901732
101	46	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:23:05.904339	2025-02-08 08:23:05.90434
102	47	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:23:05.905307	2025-02-08 08:23:05.905308
103	48	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:23:05.909869	2025-02-08 08:23:05.90987
104	48	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:23:05.909871	2025-02-08 08:23:05.909872
105	48	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:23:05.909873	2025-02-08 08:23:05.909873
106	48	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:23:05.909874	2025-02-08 08:23:05.909875
107	48	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:23:05.909876	2025-02-08 08:23:05.909876
108	48	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:23:05.909877	2025-02-08 08:23:05.909878
109	48	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:23:05.909879	2025-02-08 08:23:05.909879
110	48	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:23:05.90988	2025-02-08 08:23:05.909881
111	48	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:23:05.909881	2025-02-08 08:23:05.909882
112	49	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:23:05.912517	2025-02-08 08:23:05.912518
113	50	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:23:05.914042	2025-02-08 08:23:05.914043
114	50	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:23:05.914043	2025-02-08 08:23:05.914044
115	50	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:23:05.914045	2025-02-08 08:23:05.914046
116	51		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:26:56.793286	2025-02-08 08:26:56.793287
117	52		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:26:56.795207	2025-02-08 08:26:56.795208
118	53		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:26:56.795817	2025-02-08 08:26:56.795818
119	54	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:26:56.820463	2025-02-08 08:26:56.820465
120	55	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:26:56.822665	2025-02-08 08:26:56.822666
121	55	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:26:56.822667	2025-02-08 08:26:56.822668
122	55	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:26:56.822668	2025-02-08 08:26:56.822669
123	55	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:26:56.82267	2025-02-08 08:26:56.82267
124	56	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:26:56.824917	2025-02-08 08:26:56.824918
125	57	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:26:56.825866	2025-02-08 08:26:56.825867
126	58	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:26:56.829642	2025-02-08 08:26:56.829642
127	58	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:26:56.829643	2025-02-08 08:26:56.829644
128	58	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:26:56.829645	2025-02-08 08:26:56.829645
129	58	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:26:56.829646	2025-02-08 08:26:56.829647
130	58	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:26:56.829647	2025-02-08 08:26:56.829648
131	58	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:26:56.829649	2025-02-08 08:26:56.829649
132	58	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:26:56.82965	2025-02-08 08:26:56.829651
133	58	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:26:56.829651	2025-02-08 08:26:56.829652
134	58	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:26:56.829653	2025-02-08 08:26:56.829653
135	59	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:26:56.832264	2025-02-08 08:26:56.832265
136	60	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:26:56.833817	2025-02-08 08:26:56.833818
137	60	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:26:56.833819	2025-02-08 08:26:56.83382
138	60	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:26:56.83382	2025-02-08 08:26:56.833821
139	61		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:31:54.069668	2025-02-08 08:31:54.069669
140	62		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:31:54.071039	2025-02-08 08:31:54.071041
141	63		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:31:54.071718	2025-02-08 08:31:54.071719
142	64	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:31:54.073351	2025-02-08 08:31:54.073352
143	65	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:31:54.075781	2025-02-08 08:31:54.075782
144	65	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:31:54.075783	2025-02-08 08:31:54.075784
145	65	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:31:54.075785	2025-02-08 08:31:54.075786
146	65	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:31:54.075787	2025-02-08 08:31:54.075788
147	66	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:31:54.077465	2025-02-08 08:31:54.077466
148	67	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:31:54.078347	2025-02-08 08:31:54.078348
149	68	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:31:54.081276	2025-02-08 08:31:54.081277
150	68	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:31:54.081278	2025-02-08 08:31:54.081279
151	68	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:31:54.08128	2025-02-08 08:31:54.081281
152	68	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:31:54.081281	2025-02-08 08:31:54.081282
153	68	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:31:54.081283	2025-02-08 08:31:54.081284
154	68	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:31:54.081285	2025-02-08 08:31:54.081285
155	68	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:31:54.081286	2025-02-08 08:31:54.081287
156	68	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:31:54.081288	2025-02-08 08:31:54.081289
157	68	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:31:54.08129	2025-02-08 08:31:54.08129
158	69	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:31:54.082687	2025-02-08 08:31:54.082688
159	70	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:31:54.084518	2025-02-08 08:31:54.084519
160	70	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:31:54.08452	2025-02-08 08:31:54.084521
161	70	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:31:54.084521	2025-02-08 08:31:54.084522
162	71		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-08 08:45:13.067935	2025-02-08 08:45:13.067938
163	72		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-08 08:45:13.070552	2025-02-08 08:45:13.070554
164	73		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-08 08:45:13.071218	2025-02-08 08:45:13.07122
165	74	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-08 08:45:13.073142	2025-02-08 08:45:13.073144
166	75	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-08 08:45:13.075973	2025-02-08 08:45:13.075974
167	75	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:45:13.075976	2025-02-08 08:45:13.075977
168	75	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-08 08:45:13.075978	2025-02-08 08:45:13.075979
169	75	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-08 08:45:13.07598	2025-02-08 08:45:13.075981
170	76	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-08 08:45:13.078014	2025-02-08 08:45:13.078015
171	77	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-08 08:45:13.079087	2025-02-08 08:45:13.079088
172	78	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-08 08:45:13.083635	2025-02-08 08:45:13.083636
173	78	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-08 08:45:13.083637	2025-02-08 08:45:13.083638
174	78	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-08 08:45:13.083639	2025-02-08 08:45:13.08364
175	78	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-08 08:45:13.083641	2025-02-08 08:45:13.083642
176	78	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-08 08:45:13.083643	2025-02-08 08:45:13.083644
177	78	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-08 08:45:13.083645	2025-02-08 08:45:13.083645
178	78	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-08 08:45:13.083646	2025-02-08 08:45:13.083647
179	78	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-08 08:45:13.083648	2025-02-08 08:45:13.083649
180	78	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-08 08:45:13.08365	2025-02-08 08:45:13.083651
181	79	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-08 08:45:13.085826	2025-02-08 08:45:13.085827
182	80	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-08 08:45:13.08716	2025-02-08 08:45:13.087161
183	80	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-08 08:45:13.087162	2025-02-08 08:45:13.087163
184	80	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-08 08:45:13.087164	2025-02-08 08:45:13.087165
185	81		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	\N	\N	pending	2025-02-09 09:05:39.796771	2025-02-09 09:05:39.796772
186	82		1000.00	PC	10500.00	PC CAMERA	\N	\N	pending	2025-02-09 09:05:39.799358	2025-02-09 09:05:39.799359
187	83		1000.00	EA	1800.00	MOUSE PAD	\N	\N	pending	2025-02-09 09:05:39.800113	2025-02-09 09:05:39.800114
188	84	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	\N	\N	pending	2025-02-09 09:05:39.803227	2025-02-09 09:05:39.803228
189	85	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	\N	\N	pending	2025-02-09 09:05:39.805194	2025-02-09 09:05:39.805195
190	85	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	\N	\N	pending	2025-02-09 09:05:39.805196	2025-02-09 09:05:39.805197
191	85	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	\N	\N	pending	2025-02-09 09:05:39.805198	2025-02-09 09:05:39.805198
192	85	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	\N	\N	pending	2025-02-09 09:05:39.805199	2025-02-09 09:05:39.8052
193	86	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	\N	\N	pending	2025-02-09 09:05:39.806972	2025-02-09 09:05:39.806973
194	87	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	\N	\N	pending	2025-02-09 09:05:39.807852	2025-02-09 09:05:39.807853
195	88	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	\N	\N	pending	2025-02-09 09:05:39.811123	2025-02-09 09:05:39.811124
196	88	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	\N	\N	pending	2025-02-09 09:05:39.811125	2025-02-09 09:05:39.811126
197	88	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	\N	\N	pending	2025-02-09 09:05:39.811127	2025-02-09 09:05:39.811127
198	88	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	\N	\N	pending	2025-02-09 09:05:39.811128	2025-02-09 09:05:39.811129
199	88	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	\N	\N	pending	2025-02-09 09:05:39.811129	2025-02-09 09:05:39.81113
200	88	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	\N	\N	pending	2025-02-09 09:05:39.811131	2025-02-09 09:05:39.811131
201	88	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	\N	\N	pending	2025-02-09 09:05:39.811132	2025-02-09 09:05:39.811133
202	88	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	\N	\N	pending	2025-02-09 09:05:39.811134	2025-02-09 09:05:39.811134
203	88	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	\N	\N	pending	2025-02-09 09:05:39.811135	2025-02-09 09:05:39.811136
204	89	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	\N	\N	pending	2025-02-09 09:05:39.812683	2025-02-09 09:05:39.812684
205	90	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	\N	\N	pending	2025-02-09 09:05:39.82489	2025-02-09 09:05:39.824893
206	90	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	\N	\N	pending	2025-02-09 09:05:39.824894	2025-02-09 09:05:39.824895
207	90	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	\N	\N	pending	2025-02-09 09:05:39.824896	2025-02-09 09:05:39.824896
\.


--
-- Data for Name: order_assignments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_assignments (id, analysis_item_id, supplier_id, quantity, unit_price, total_price, status, notification_sent, notification_status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, supplier_id, quantity, price, total, status, created_at, updated_at) FROM stdin;
167	\N	280	1	1.00	5784.00	5784.00	pending	2025-02-27 10:37:20.285898	2025-02-27 10:49:54.439709
168	\N	281	1	1.00	47875.00	47875.00	pending	2025-02-27 10:37:20.2859	2025-02-27 10:49:54.439716
169	\N	282	1	150.00	1786.00	267900.00	pending	2025-02-27 10:37:20.285902	2025-02-27 10:49:54.439718
149	\N	283	1	1.00	1800.00	1800.00	pending	2025-02-27 10:37:20.231796	2025-02-27 10:49:56.149692
148	\N	283	1	1.00	10500.00	10500.00	pending	2025-02-27 10:37:20.223398	2025-02-27 10:49:58.136919
147	\N	283	1	0.00	2750.00	0.00	pending	2025-02-27 10:37:20.187876	2025-02-27 10:49:59.913377
150	\N	284	1	20.00	857.00	17140.00	pending	2025-02-27 10:37:20.239827	2025-02-27 10:50:01.529118
151	\N	285	1	34.00	36000.00	1224000.00	pending	2025-02-27 10:37:20.248128	2025-02-27 10:50:05.149777
152	\N	286	1	10.00	16284.00	162840.00	pending	2025-02-27 10:37:20.24813	2025-02-27 10:50:05.14978
153	\N	287	1	10.00	8000.00	80000.00	pending	2025-02-27 10:37:20.248131	2025-02-27 10:50:05.149781
154	\N	288	1	75.00	9000.00	675000.00	pending	2025-02-27 10:37:20.248133	2025-02-27 10:50:05.149782
155	\N	289	1	840.00	1350.00	1134000.00	pending	2025-02-27 10:37:20.256101	2025-02-27 10:50:08.37223
156	\N	290	1	10.00	2982.00	29820.00	pending	2025-02-27 10:37:20.263596	2025-02-27 10:50:10.175103
157	\N	291	1	20.00	4180.00	83600.00	pending	2025-02-27 10:37:20.271811	2025-02-27 10:50:12.847643
158	\N	292	1	10.00	6000.00	60000.00	pending	2025-02-27 10:37:20.271813	2025-02-27 10:50:12.847647
159	\N	293	1	40.00	2700.00	108000.00	pending	2025-02-27 10:37:20.271815	2025-02-27 10:50:12.847648
160	\N	294	1	500.00	145.00	72500.00	pending	2025-02-27 10:37:20.271817	2025-02-27 10:50:12.84765
161	\N	295	1	1000.00	600.00	600000.00	pending	2025-02-27 10:37:20.271818	2025-02-27 10:50:12.847651
162	\N	296	1	1500.00	405.00	607500.00	pending	2025-02-27 10:37:20.27182	2025-02-27 10:50:12.847652
163	\N	297	1	100.00	1420.00	142000.00	pending	2025-02-27 10:37:20.271821	2025-02-27 10:50:12.847653
164	\N	298	1	800.00	430.00	344000.00	pending	2025-02-27 10:37:20.271822	2025-02-27 10:50:12.847654
165	\N	299	1	1000.00	320.00	320000.00	pending	2025-02-27 10:37:20.271824	2025-02-27 10:50:12.847655
166	\N	300	1	20.00	11975.00	239500.00	pending	2025-02-27 10:37:20.2785	2025-02-27 10:50:14.467235
171	\N	283	1	1.00	10500.00	10500.00	unprocessed	2025-02-27 10:50:36.708915	2025-02-27 10:58:44.685758
120	\N	347	3	18.00	5121.97	92195.46	pending	2025-02-11 00:41:22.84306	2025-02-27 09:44:11.319261
121	\N	281	1	39.00	47875.00	1867125.00	pending	2025-02-11 00:41:22.843061	2025-02-27 09:44:11.319266
122	\N	250	1	31.00	822.53	25498.43	pending	2025-02-11 00:41:22.843062	2025-02-27 09:44:11.319267
123	\N	299	1	10.00	320.00	3200.00	pending	2025-02-11 00:41:22.843063	2025-02-27 09:44:11.319269
144	\N	280	1	1.00	5784.00	5784.00	pending	2025-02-14 01:10:46.197294	2025-02-27 09:44:15.24883
145	\N	281	1	1.00	47875.00	47875.00	pending	2025-02-14 01:10:46.197296	2025-02-27 09:44:15.248841
146	\N	282	1	150.00	1786.00	267900.00	pending	2025-02-14 01:10:46.197298	2025-02-27 09:44:15.248844
100	\N	280	1	1.00	5784.00	5784.00	pending	2025-02-10 13:52:31.030802	2025-02-27 09:44:18.326939
101	\N	281	1	1.00	47875.00	47875.00	pending	2025-02-10 13:52:31.030805	2025-02-27 09:44:18.326941
102	\N	282	1	150.00	1786.00	267900.00	pending	2025-02-10 13:52:31.030807	2025-02-27 09:44:18.326942
82	\N	283	1	1.00	1800.00	1800.00	pending	2025-02-10 13:52:30.803196	2025-02-27 09:44:21.249235
81	\N	283	1	1.00	10500.00	10500.00	pending	2025-02-10 13:52:30.748862	2025-02-27 09:44:23.634169
80	\N	283	1	0.00	2750.00	0.00	pending	2025-02-10 13:52:30.646267	2025-02-27 09:44:26.865195
126	\N	283	1	1.00	1800.00	1800.00	pending	2025-02-14 01:10:46.099968	2025-02-27 09:44:28.948357
125	\N	283	1	1.00	10500.00	10500.00	pending	2025-02-14 01:10:46.087076	2025-02-27 09:44:32.485617
99	\N	300	1	20.00	11975.00	239500.00	pending	2025-02-10 13:52:30.947354	2025-02-27 09:44:36.058015
112	\N	300	1	34.00	11975.00	407150.00	pending	2025-02-11 00:41:22.832807	2025-02-27 09:44:39.599489
113	\N	231	1	75.00	12.53	939.75	pending	2025-02-11 00:41:22.832808	2025-02-27 09:44:39.5995
114	\N	250	1	88.00	822.53	72382.64	pending	2025-02-11 00:41:22.832809	2025-02-27 09:44:39.599502
143	\N	300	1	20.00	11975.00	239500.00	pending	2025-02-14 01:10:46.187446	2025-02-27 09:44:42.693825
90	\N	291	1	20.00	4180.00	83600.00	pending	2025-02-10 13:52:30.935638	2025-02-27 09:44:47.779388
91	\N	292	1	10.00	6000.00	60000.00	pending	2025-02-10 13:52:30.93564	2025-02-27 09:44:47.779391
92	\N	293	1	40.00	2700.00	108000.00	pending	2025-02-10 13:52:30.935642	2025-02-27 09:44:47.779392
93	\N	294	1	500.00	145.00	72500.00	pending	2025-02-10 13:52:30.935644	2025-02-27 09:44:47.779393
94	\N	295	1	1000.00	600.00	600000.00	pending	2025-02-10 13:52:30.935645	2025-02-27 09:44:47.779394
95	\N	296	1	1500.00	405.00	607500.00	pending	2025-02-10 13:52:30.935647	2025-02-27 09:44:47.779395
96	\N	297	1	100.00	1420.00	142000.00	pending	2025-02-10 13:52:30.935648	2025-02-27 09:44:47.779395
97	\N	298	1	800.00	430.00	344000.00	pending	2025-02-10 13:52:30.93565	2025-02-27 09:44:47.779396
98	\N	299	1	1000.00	320.00	320000.00	pending	2025-02-10 13:52:30.935652	2025-02-27 09:44:47.779397
134	\N	291	1	20.00	4180.00	83600.00	pending	2025-02-14 01:10:46.164607	2025-02-27 09:44:51.546105
135	\N	292	1	10.00	6000.00	60000.00	pending	2025-02-14 01:10:46.16461	2025-02-27 09:44:51.546109
136	\N	293	1	40.00	2700.00	108000.00	pending	2025-02-14 01:10:46.164611	2025-02-27 09:44:51.54611
137	\N	294	1	500.00	145.00	72500.00	pending	2025-02-14 01:10:46.164613	2025-02-27 09:44:51.546112
138	\N	295	1	1000.00	600.00	600000.00	pending	2025-02-14 01:10:46.164614	2025-02-27 09:44:51.546113
139	\N	296	1	1500.00	405.00	607500.00	pending	2025-02-14 01:10:46.164616	2025-02-27 09:44:51.546114
140	\N	297	1	100.00	1420.00	142000.00	pending	2025-02-14 01:10:46.164617	2025-02-27 09:44:51.546116
141	\N	298	1	800.00	430.00	344000.00	pending	2025-02-14 01:10:46.164618	2025-02-27 09:44:51.546117
142	\N	299	1	1000.00	320.00	320000.00	pending	2025-02-14 01:10:46.16462	2025-02-27 09:44:51.546118
89	\N	290	1	10.00	2982.00	29820.00	pending	2025-02-10 13:52:30.900233	2025-02-27 09:45:05.204681
133	\N	290	1	10.00	2982.00	29820.00	pending	2025-02-14 01:10:46.150933	2025-02-27 09:45:07.904184
88	\N	289	1	840.00	1350.00	1134000.00	pending	2025-02-10 13:52:30.880262	2025-02-27 09:45:11.055604
132	\N	289	1	840.00	1350.00	1134000.00	pending	2025-02-14 01:10:46.139383	2025-02-27 09:45:13.398578
84	\N	285	1	34.00	36000.00	1224000.00	pending	2025-02-10 13:52:30.854376	2025-02-27 09:45:17.036819
85	\N	286	1	10.00	16284.00	162840.00	pending	2025-02-10 13:52:30.85438	2025-02-27 09:45:17.036826
86	\N	287	1	10.00	8000.00	80000.00	pending	2025-02-10 13:52:30.854381	2025-02-27 09:45:17.036827
87	\N	288	1	75.00	9000.00	675000.00	pending	2025-02-10 13:52:30.854396	2025-02-27 09:45:17.036828
128	\N	285	1	34.00	36000.00	1224000.00	pending	2025-02-14 01:10:46.125896	2025-02-27 09:45:19.163833
129	\N	286	1	10.00	16284.00	162840.00	pending	2025-02-14 01:10:46.125899	2025-02-27 09:45:19.163838
130	\N	287	1	10.00	8000.00	80000.00	pending	2025-02-14 01:10:46.1259	2025-02-27 09:45:19.163839
131	\N	288	1	75.00	9000.00	675000.00	pending	2025-02-14 01:10:46.125902	2025-02-27 09:45:19.163841
83	\N	284	1	20.00	857.00	17140.00	pending	2025-02-10 13:52:30.827514	2025-02-27 09:45:29.496427
127	\N	284	1	20.00	857.00	17140.00	pending	2025-02-14 01:10:46.11336	2025-02-27 09:45:33.571109
124	\N	283	1	0.00	2750.00	0.00	pending	2025-02-14 01:10:46.068516	2025-02-27 09:45:35.289576
172	\N	283	1	1.00	1800.00	1800.00	unprocessed	2025-02-27 10:50:36.719063	2025-02-27 10:58:46.762063
173	\N	284	1	20.00	857.00	17140.00	unprocessed	2025-02-27 10:50:36.730501	2025-02-27 10:58:49.362488
174	\N	285	1	34.00	36000.00	1224000.00	unprocessed	2025-02-27 10:50:36.754032	2025-02-27 10:58:50.966213
178	\N	289	1	840.00	1350.00	1134000.00	unprocessed	2025-02-27 10:50:36.764291	2025-02-27 10:58:52.568298
179	\N	290	1	10.00	2982.00	29820.00	unprocessed	2025-02-27 10:50:36.771201	2025-02-27 10:58:54.14292
180	\N	291	1	20.00	4180.00	83600.00	unprocessed	2025-02-27 10:50:36.782413	2025-02-27 10:58:55.928826
181	\N	292	1	10.00	6000.00	60000.00	unprocessed	2025-02-27 10:50:36.782415	2025-02-27 10:58:55.928833
182	\N	293	1	40.00	2700.00	108000.00	unprocessed	2025-02-27 10:50:36.782417	2025-02-27 10:58:55.928835
183	\N	294	1	500.00	145.00	72500.00	unprocessed	2025-02-27 10:50:36.782418	2025-02-27 10:58:55.928837
184	\N	295	1	1000.00	600.00	600000.00	unprocessed	2025-02-27 10:50:36.78242	2025-02-27 10:58:55.928838
185	\N	296	1	1500.00	405.00	607500.00	unprocessed	2025-02-27 10:50:36.782421	2025-02-27 10:58:55.92884
186	\N	297	1	100.00	1420.00	142000.00	unprocessed	2025-02-27 10:50:36.782423	2025-02-27 10:58:55.928841
187	\N	298	1	800.00	430.00	344000.00	unprocessed	2025-02-27 10:50:36.782424	2025-02-27 10:58:55.928843
188	\N	299	1	1000.00	320.00	320000.00	unprocessed	2025-02-27 10:50:36.782426	2025-02-27 10:58:55.928844
189	\N	300	1	20.00	11975.00	239500.00	unprocessed	2025-02-27 10:50:36.793206	2025-02-27 10:58:57.504996
170	\N	283	1	0.00	2750.00	0.00	unprocessed	2025-02-27 10:50:36.694762	2025-02-27 10:58:42.089871
175	\N	286	1	10.00	16284.00	162840.00	unprocessed	2025-02-27 10:50:36.754035	2025-02-27 10:58:50.966215
176	\N	287	1	10.00	8000.00	80000.00	unprocessed	2025-02-27 10:50:36.754037	2025-02-27 10:58:50.966216
177	\N	288	1	75.00	9000.00	675000.00	unprocessed	2025-02-27 10:50:36.754038	2025-02-27 10:58:50.966216
190	\N	280	1	1.00	5784.00	5784.00	unprocessed	2025-02-27 10:50:36.801393	2025-02-27 10:58:59.485804
191	\N	281	1	1.00	47875.00	47875.00	unprocessed	2025-02-27 10:50:36.801395	2025-02-27 10:58:59.485807
192	\N	282	1	150.00	1786.00	267900.00	unprocessed	2025-02-27 10:50:36.801397	2025-02-27 10:58:59.485808
193	\N	283	1	1.00	10500.00	10500.00	unprocessed	2025-02-27 10:59:16.197708	2025-02-27 11:07:57.780813
195	\N	364	1	10.00	100.00	1000.00	unprocessed	2025-02-27 11:03:53.055306	2025-02-27 11:07:57.780822
196	\N	364	1	10.00	100.00	1000.00	unprocessed	2025-02-27 11:04:58.340852	2025-02-27 11:07:57.780825
194	\N	283	1	1.00	1800.00	1800.00	unprocessed	2025-02-27 10:59:16.241462	2025-02-27 11:07:59.424467
197	90	283	1	1.00	10500.00	10500.00	unprocessed	2025-02-27 11:08:26.048884	2025-02-27 11:08:26.048888
198	91	285	1	34.00	36000.00	1224000.00	unprocessed	2025-02-27 11:08:26.063031	2025-02-27 11:08:26.063032
199	91	286	1	10.00	16284.00	162840.00	unprocessed	2025-02-27 11:08:26.063033	2025-02-27 11:08:26.063034
200	91	287	1	10.00	8000.00	80000.00	unprocessed	2025-02-27 11:08:26.063035	2025-02-27 11:08:26.063036
201	91	288	1	75.00	9000.00	675000.00	unprocessed	2025-02-27 11:08:26.063036	2025-02-27 11:08:26.063037
202	92	283	1	0.00	2750.00	0.00	unprocessed	2025-03-01 13:38:58.514574	2025-03-01 13:38:58.514579
203	93	283	1	1.00	10500.00	10500.00	unprocessed	2025-03-01 13:38:58.547046	2025-03-01 13:38:58.547048
204	94	283	1	1.00	1800.00	1800.00	unprocessed	2025-03-01 13:38:58.560325	2025-03-01 13:38:58.560327
205	95	284	1	20.00	857.00	17140.00	unprocessed	2025-03-01 13:38:58.569237	2025-03-01 13:38:58.569239
206	96	285	1	34.00	36000.00	1224000.00	unprocessed	2025-03-01 13:38:58.578922	2025-03-01 13:38:58.578924
207	96	286	1	10.00	16284.00	162840.00	unprocessed	2025-03-01 13:38:58.578925	2025-03-01 13:38:58.578926
208	96	287	4	10.00	8000.00	80000.00	unprocessed	2025-03-01 13:38:58.578927	2025-03-01 13:38:58.578927
209	96	288	4	75.00	9000.00	675000.00	unprocessed	2025-03-01 13:38:58.578928	2025-03-01 13:38:58.578929
210	97	289	1	840.00	1350.00	1134000.00	unprocessed	2025-03-01 13:38:58.58813	2025-03-01 13:38:58.588132
211	98	290	1	10.00	2982.00	29820.00	unprocessed	2025-03-01 13:38:58.597013	2025-03-01 13:38:58.597015
212	99	291	1	20.00	4180.00	83600.00	unprocessed	2025-03-01 13:38:58.611684	2025-03-01 13:38:58.611686
213	99	292	1	10.00	6000.00	60000.00	unprocessed	2025-03-01 13:38:58.611687	2025-03-01 13:38:58.611688
214	99	293	1	40.00	2700.00	108000.00	unprocessed	2025-03-01 13:38:58.611689	2025-03-01 13:38:58.61169
215	99	294	1	500.00	145.00	72500.00	unprocessed	2025-03-01 13:38:58.611691	2025-03-01 13:38:58.611692
216	99	295	1	1000.00	600.00	600000.00	unprocessed	2025-03-01 13:38:58.611693	2025-03-01 13:38:58.611693
217	99	296	1	1500.00	405.00	607500.00	unprocessed	2025-03-01 13:38:58.611694	2025-03-01 13:38:58.611695
218	99	297	1	100.00	1420.00	142000.00	unprocessed	2025-03-01 13:38:58.611696	2025-03-01 13:38:58.611697
219	99	298	1	800.00	430.00	344000.00	unprocessed	2025-03-01 13:38:58.611697	2025-03-01 13:38:58.611698
220	99	299	1	1000.00	320.00	320000.00	unprocessed	2025-03-01 13:38:58.611699	2025-03-01 13:38:58.6117
221	100	300	1	20.00	11975.00	239500.00	unprocessed	2025-03-01 13:38:58.621042	2025-03-01 13:38:58.621044
222	101	280	1	1.00	5784.00	5784.00	unprocessed	2025-03-01 13:38:58.628406	2025-03-01 13:38:58.628408
223	101	281	1	1.00	47875.00	47875.00	unprocessed	2025-03-01 13:38:58.628409	2025-03-01 13:38:58.62841
224	101	282	1	150.00	1786.00	267900.00	unprocessed	2025-03-01 13:38:58.62841	2025-03-01 13:38:58.628411
\.


--
-- Data for Name: order_processing_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_processing_items (id, user_id, order_item_id, order_no, ship_name, product_id, product_name, product_code, supplier_name, quantity, price, total, status, added_at, processed_at) FROM stdin;
22	1	200	ORD-20250227110826-225	阿里号	287	EGG WHITE PASTEURIZED FRZ	99PRD011027	阿里	10.00	8000.00	80000.00	processed	2025-03-01 13:40:35.280778	2025-03-01 13:40:54.532315
21	1	199	ORD-20250227110826-225	阿里号	286	EGG YOLK SUGAR PASTEURIZED FRZ	99PRD011023	阿里	10.00	16284.00	162840.00	processed	2025-03-01 13:40:35.265201	2025-03-01 13:40:54.533953
18	1	200	ORD-20250227110826-225	阿里号	287	EGG WHITE PASTEURIZED FRZ	99PRD011027	阿里	10.00	8000.00	80000.00	processed	2025-02-28 07:53:50.489987	2025-03-01 13:40:54.534544
19	1	201	ORD-20250227110826-225	阿里号	288	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	99PRD011031	阿里	75.00	9000.00	675000.00	processed	2025-02-28 07:53:50.494368	2025-03-01 13:40:54.535342
20	1	198	ORD-20250227110826-225	阿里号	285	BUTTER UNSALTED 82%BF 1 LB	99PRD010725	阿里	34.00	36000.00	1224000.00	processed	2025-03-01 13:40:35.250751	2025-03-01 13:40:54.535942
17	1	199	ORD-20250227110826-225	阿里号	286	EGG YOLK SUGAR PASTEURIZED FRZ	99PRD011023	阿里	10.00	16284.00	162840.00	processed	2025-02-28 07:53:50.485039	2025-03-01 13:40:54.540744
16	1	198	ORD-20250227110826-225	阿里号	285	BUTTER UNSALTED 82%BF 1 LB	99PRD010725	阿里	34.00	36000.00	1224000.00	processed	2025-02-28 07:53:50.479645	2025-03-01 13:40:54.547309
\.


--
-- Data for Name: order_uploads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_uploads (id, file_name, country_id, ship_id, upload_date, status, error_message, created_at, updated_at) FROM stdin;
1	0714.xlsx	2	1	2025-02-08 08:13:08.464674	pending	\N	2025-02-08 08:13:08.46468	2025-02-08 08:13:08.464681
2	0714.xlsx	2	1	2025-02-08 08:13:41.816037	pending	\N	2025-02-08 08:13:41.816042	2025-02-08 08:13:41.816043
3	0714.xlsx	2	1	2025-02-08 08:16:51.126606	pending	\N	2025-02-08 08:16:51.12661	2025-02-08 08:16:51.126612
4	0714.xlsx	1	1	2025-02-08 08:19:50.65465	pending	\N	2025-02-08 08:19:50.654655	2025-02-08 08:19:50.654657
5	0714.xlsx	1	1	2025-02-08 08:23:05.88431	pending	\N	2025-02-08 08:23:05.884313	2025-02-08 08:23:05.884314
6	0714.xlsx	1	1	2025-02-08 08:26:56.789034	pending	\N	2025-02-08 08:26:56.789037	2025-02-08 08:26:56.789038
7	0714.xlsx	2	1	2025-02-08 08:31:54.066172	pending	\N	2025-02-08 08:31:54.066176	2025-02-08 08:31:54.066177
8	0714.xlsx	2	1	2025-02-08 08:45:13.064207	pending	\N	2025-02-08 08:45:13.064211	2025-02-08 08:45:13.064212
9	0714.xlsx	2	1	2025-02-09 09:05:39.792777	pending	\N	2025-02-09 09:05:39.792781	2025-02-09 09:05:39.792782
10	0714.xlsx	1	1	2025-02-09 09:29:01.590589	completed	\N	2025-02-09 09:29:01.590595	2025-02-09 09:29:01.719925
11	0714.xlsx	1	1	2025-02-09 09:31:54.387623	completed	\N	2025-02-09 09:31:54.387626	2025-02-09 09:31:54.462901
12	0714.xlsx	1	2	2025-02-09 09:32:03.061006	completed	\N	2025-02-09 09:32:03.061013	2025-02-09 09:32:03.0976
13	0714.xlsx	2	2	2025-02-09 09:32:49.571535	completed	\N	2025-02-09 09:32:49.57154	2025-02-09 09:32:49.644029
14	0714.xlsx	2	2	2025-02-09 09:35:52.399497	completed	\N	2025-02-09 09:35:52.3995	2025-02-09 09:35:52.48164
15	0714.xlsx	1	1	2025-02-09 09:38:25.386421	completed	\N	2025-02-09 09:38:25.386426	2025-02-09 09:38:25.418933
16	0714.xlsx	2	2	2025-02-09 09:45:12.465515	completed	\N	2025-02-09 09:45:12.465519	2025-02-09 09:45:12.536383
17	0714.xlsx	2	1	2025-02-09 13:26:31.899001	completed	\N	2025-02-09 13:26:31.899007	2025-02-09 13:26:31.98696
19	0714.xlsx	1	1	2025-02-09 13:49:54.718259	failed	name 'Order' is not defined	2025-02-09 13:49:54.718262	2025-02-09 13:49:54.718262
21	0714.xlsx	2	2	2025-02-09 13:52:01.784278	failed	'order_no'	2025-02-09 13:52:01.78428	2025-02-09 13:52:01.784281
23	0714.xlsx	1	2	2025-02-09 13:53:31.816965	failed	'product_code' is an invalid keyword argument for OrderItem	2025-02-09 13:53:31.816967	2025-02-09 13:53:31.816968
25	0714.xlsx	2	1	2025-02-09 14:00:41.636459	failed	(psycopg2.errors.NumericValueOutOfRange) numeric field overflow\nDETAIL:  A field with precision 10, scale 2 must round to an absolute value less than 10^8.\n\n[SQL: INSERT INTO orders (order_no, ship_id, company_id, port_id, order_date, delivery_date, status, total_amount, notes, created_at, updated_at) VALUES (%(order_no)s, %(ship_id)s, %(company_id)s, %(port_id)s, %(order_date)s, %(delivery_date)s, %(status)s, %(total_amount)s, %(notes)s, %(created_at)s, %(updated_at)s) RETURNING orders.id]\n[parameters: {'order_no': 'PO67904411', 'ship_id': 1, 'company_id': 1, 'port_id': 1, 'order_date': datetime.datetime(2024, 6, 27, 0, 0), 'delivery_date': Timestamp('2024-07-14 00:00:00'), 'status': 'draft', 'total_amount': Decimal('128568000'), 'notes': '', 'created_at': datetime.datetime(2025, 2, 9, 14, 0, 41, 632046), 'updated_at': datetime.datetime(2025, 2, 9, 14, 0, 41, 632047)}]\n(Background on this error at: https://sqlalche.me/e/20/9h9h)	2025-02-09 14:00:41.636462	2025-02-09 14:00:41.636463
27	0714.xlsx	1	2	2025-02-09 14:16:27.239031	failed	(psycopg2.errors.NumericValueOutOfRange) numeric field overflow\nDETAIL:  A field with precision 10, scale 2 must round to an absolute value less than 10^8.\n\n[SQL: UPDATE orders SET total_amount=%(total_amount)s, updated_at=%(updated_at)s WHERE orders.id = %(orders_id)s]\n[parameters: {'total_amount': Decimal('128568000'), 'updated_at': datetime.datetime(2025, 2, 9, 14, 16, 27, 233758), 'orders_id': 10}]\n(Background on this error at: https://sqlalche.me/e/20/9h9h)	2025-02-09 14:16:27.239034	2025-02-09 14:16:27.239035
28	0714.xlsx	1	2	2025-02-09 14:21:15.89296	completed	\N	2025-02-09 14:21:15.892963	2025-02-09 14:21:15.892964
29	0714.xlsx	2	2	2025-02-09 14:25:12.681076	completed	\N	2025-02-09 14:25:12.681079	2025-02-09 14:25:12.68108
30	0714.xlsx	1	2	2025-02-09 14:35:48.169092	completed	\N	2025-02-09 14:35:48.169096	2025-02-09 14:35:48.169097
31	0714.xlsx	2	1	2025-02-09 14:43:35.033349	completed	\N	2025-02-09 14:43:35.033352	2025-02-09 14:43:35.033353
32	0714.xlsx	1	2	2025-02-10 05:39:42.664839	completed	\N	2025-02-10 05:39:42.664843	2025-02-10 05:39:42.664844
33	0714.xlsx	1	1	2025-02-10 06:11:03.416828	completed	\N	2025-02-10 06:11:03.416832	2025-02-10 06:11:03.416833
34	0714.xlsx	1	1	2025-02-10 06:17:38.035927	completed	\N	2025-02-10 06:17:38.035933	2025-02-10 06:17:38.035934
35	0714.xlsx	2	1	2025-02-10 06:23:01.449913	completed	\N	2025-02-10 06:23:01.449918	2025-02-10 06:23:01.449919
36	0714.xlsx	2	2	2025-02-10 06:27:24.415595	completed	\N	2025-02-10 06:27:24.415601	2025-02-10 06:27:24.415602
37	0714.xlsx	1	1	2025-02-10 06:33:55.910228	completed	\N	2025-02-10 06:33:55.910234	2025-02-10 06:33:55.910236
38	0714.xlsx	2	2	2025-02-10 13:52:13.105178	completed	\N	2025-02-10 13:52:13.105182	2025-02-10 13:52:13.105183
39	0714.xlsx	2	2	2025-02-14 01:09:35.824883	completed	\N	2025-02-14 01:09:35.824887	2025-02-14 01:09:35.824888
40	0714.xlsx	1	1	2025-02-27 10:37:12.789495	completed	\N	2025-02-27 10:37:12.7895	2025-02-27 10:37:12.789501
41	0714.xlsx	2	1	2025-02-27 10:50:25.696585	completed	\N	2025-02-27 10:50:25.696588	2025-02-27 10:50:25.696589
42	0714.xlsx	2	1	2025-02-27 10:59:09.729835	completed	\N	2025-02-27 10:59:09.729839	2025-02-27 10:59:09.72984
43	0714.xlsx	2	1	2025-02-27 11:08:07.835932	completed	\N	2025-02-27 11:08:07.835935	2025-02-27 11:08:07.835936
44	0714.xlsx	2	1	2025-03-01 13:38:31.046031	completed	\N	2025-03-01 13:38:31.046035	2025-03-01 13:38:31.046036
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, order_no, ship_id, company_id, port_id, order_date, delivery_date, status, total_amount, notes, created_at, updated_at) FROM stdin;
90	ORD-20250227110825-222	1	1	1	2024-07-09 00:00:00	2024-07-14 00:00:00	pending	10500.00		2025-02-27 11:08:25.988262	2025-02-27 11:08:26.044958
91	ORD-20250227110826-225	1	1	1	2024-06-27 00:00:00	2024-07-14 00:00:00	pending	2141840.00		2025-02-27 11:08:26.058348	2025-02-27 11:08:26.06196
92	ORD-20250301133858-231	1	1	1	2024-07-03 00:00:00	2024-07-14 00:00:00	pending	0.00		2025-03-01 13:38:58.506377	2025-03-01 13:38:58.506379
93	ORD-20250301133858-232	1	1	1	2024-07-09 00:00:00	2024-07-14 00:00:00	pending	10500.00		2025-03-01 13:38:58.540711	2025-03-01 13:38:58.545841
94	ORD-20250301133858-233	1	1	1	2024-07-10 00:00:00	2024-07-14 00:00:00	pending	1800.00		2025-03-01 13:38:58.558262	2025-03-01 13:38:58.559687
95	ORD-20250301133858-234	1	1	1	2024-07-12 00:00:00	2024-07-14 00:00:00	pending	17140.00		2025-03-01 13:38:58.566015	2025-03-01 13:38:58.568676
96	ORD-20250301133858-235	1	1	1	2024-06-27 00:00:00	2024-07-14 00:00:00	pending	2141840.00		2025-03-01 13:38:58.574809	2025-03-01 13:38:58.577291
97	ORD-20250301133858-236	1	1	1	2024-06-27 00:00:00	2024-07-14 00:00:00	pending	1134000.00		2025-03-01 13:38:58.585752	2025-03-01 13:38:58.587352
98	ORD-20250301133858-237	1	1	1	2024-06-27 00:00:00	2024-07-14 00:00:00	pending	29820.00		2025-03-01 13:38:58.594035	2025-03-01 13:38:58.596142
99	ORD-20250301133858-238	1	1	1	2024-07-05 00:00:00	2024-07-14 00:00:00	pending	2337600.00		2025-03-01 13:38:58.604967	2025-03-01 13:38:58.610589
100	ORD-20250301133858-239	1	1	1	2024-07-11 00:00:00	2024-07-14 00:00:00	pending	239500.00		2025-03-01 13:38:58.618365	2025-03-01 13:38:58.620454
101	ORD-20250301133858-240	1	1	1	2024-07-12 00:00:00	2024-07-14 00:00:00	pending	321559.00		2025-03-01 13:38:58.626038	2025-03-01 13:38:58.627874
\.


--
-- Data for Name: ports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ports (id, name, country_id, location, status, created_at, updated_at) FROM stdin;
1	横滨港口	1	xxx	t	2025-02-06 06:24:46.952473	2025-02-10 21:23:11.434175
2	神户	2	xxxxx	t	2025-02-14 01:01:34.765856	2025-02-14 01:01:34.765861
\.


--
-- Data for Name: product_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_history (id, product_id, name, code, category_id, country_id, supplier_id, unit, price, effective_from, effective_to, status, change_type, changed_at, changed_by) FROM stdin;
1	177	蛋类产品 209g 品牌A	01-001	1	1	1	个	531.75	2025-02-07 09:39:23	2025-08-29 09:39:23	f	update	2025-02-07 09:56:53.71117	\N
2	201	水果蔬菜类 169g 品牌B	03-025	3	1	1	包	249.38	2025-02-07 09:39:23	2025-03-13 09:39:23	f	update	2025-02-07 09:57:26.91403	\N
3	211	蛋类产品 822g 品牌B	01-035	1	2	1	ml	529.45	2025-02-07 09:39:23	2025-08-13 09:39:23	t	update	2025-02-07 09:57:42.000691	\N
4	223	蛋类产品 750g 品牌A	01-047	1	2	1	个	412.63	2025-02-07 09:39:23	2025-06-27 09:39:23	f	update	2025-02-07 10:01:29.170452	\N
5	233	水果蔬菜类 330g 品牌A	03-057	3	1	1	kg	856.40	2025-02-07 09:39:23	2025-04-07 09:39:23	f	update	2025-02-07 10:03:03.794511	\N
6	177	蛋类产品 209g 品牌A	01-001	1	1	1	个	780.00	2025-02-07 09:39:00	2025-08-29 09:39:00	f	update	2025-02-07 10:04:28.855698	\N
7	201	水果蔬菜类 169g 品牌B	03-025	3	1	1	包	300.00	2025-02-07 09:39:00	2025-03-13 09:39:00	f	update	2025-02-10 08:09:26.187319	\N
8	177	蛋类产品 209g 品牌A	01-001	1	1	1	个	800.00	2025-02-07 09:39:00	2025-08-29 09:39:00	f	update	2025-02-14 01:04:24.32123	\N
9	178	蛋类产品 918g 品牌B	01-002	1	3	1	kg	784.60	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.33507	\N
10	179	蛋类产品 556g 品牌C	01-003	1	1	1	ml	158.76	2025-02-07 09:39:23	2025-06-15 09:39:23	t	update	2025-02-14 01:04:24.347135	\N
11	180	蛋类产品 490g 品牌C	01-004	1	3	1	l	673.68	2025-02-07 09:39:23	2026-02-01 09:39:23	t	update	2025-02-14 01:04:24.354287	\N
12	181	蛋类产品 664g 品牌A	01-005	1	3	1	l	353.87	2025-02-07 09:39:23	2025-05-10 09:39:23	f	update	2025-02-14 01:04:24.359763	\N
13	182	蛋类产品 794g 品牌A	01-006	1	1	1	盒	276.56	2025-02-07 09:39:23	2025-12-25 09:39:23	t	update	2025-02-14 01:04:24.363935	\N
14	183	水果蔬菜类 641g 品牌C	03-007	3	2	1	瓶	662.83	2025-02-07 09:39:23	2025-06-21 09:39:23	t	update	2025-02-14 01:04:24.367472	\N
15	184	水果蔬菜类 812g 品牌A	03-008	3	3	1	件	183.60	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.371694	\N
16	185	水果蔬菜类 267g 品牌C	03-009	3	1	1	包	976.63	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.375743	\N
17	186	水果蔬菜类 194g 品牌B	03-010	3	2	1	kg	182.65	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-02-14 01:04:24.379502	\N
18	187	蛋类产品 684g 品牌A	01-011	1	3	1	盒	844.72	2025-02-07 09:39:23	2025-05-20 09:39:23	f	update	2025-02-14 01:04:24.383984	\N
19	188	饮料类 374g 品牌A	02-012	2	3	1	件	888.36	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.38877	\N
20	189	饮料类 533g 品牌B	02-013	2	3	1	包	429.55	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.392495	\N
21	190	蛋类产品 924g 品牌B	01-014	1	2	1	包	778.44	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.396971	\N
22	191	饮料类 934g 品牌A	02-015	2	1	1	g	237.58	2025-02-07 09:39:23	2025-06-06 09:39:23	t	update	2025-02-14 01:04:24.402869	\N
23	192	饮料类 285g 品牌A	02-016	2	3	1	件	612.29	2025-02-07 09:39:23	2025-07-12 09:39:23	t	update	2025-02-14 01:04:24.407403	\N
24	193	饮料类 191g 品牌A	02-017	2	2	1	箱	661.36	2025-02-07 09:39:23	2025-03-18 09:39:23	t	update	2025-02-14 01:04:24.412054	\N
25	194	水果蔬菜类 812g 品牌B	03-018	3	3	1	瓶	696.86	2025-02-07 09:39:23	2026-02-06 09:39:23	f	update	2025-02-14 01:04:24.416146	\N
26	195	水果蔬菜类 753g 品牌B	03-019	3	2	1	个	211.96	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.420112	\N
27	196	水果蔬菜类 666g 品牌A	03-020	3	3	1	件	387.40	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.423127	\N
28	197	蛋类产品 109g 品牌C	01-021	1	3	1	包	870.30	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.426203	\N
29	198	水果蔬菜类 250g 品牌C	03-022	3	1	1	g	656.21	2025-02-07 09:39:23	2025-07-25 09:39:23	t	update	2025-02-14 01:04:24.4299	\N
30	199	蛋类产品 782g 品牌B	01-023	1	1	1	l	481.05	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-02-14 01:04:24.43356	\N
31	200	饮料类 698g 品牌A	02-024	2	1	1	g	48.61	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.437523	\N
32	201	水果蔬菜类 169g 品牌B	03-025	3	1	2	包	300.00	2025-02-07 09:39:00	2025-03-13 09:39:00	f	update	2025-02-14 01:04:24.442042	\N
33	202	饮料类 235g 品牌C	02-026	2	1	1	个	721.65	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.444665	\N
34	203	水果蔬菜类 616g 品牌B	03-027	3	3	1	ml	232.90	2025-02-07 09:39:23	2025-06-11 09:39:23	f	update	2025-02-14 01:04:24.447439	\N
35	204	水果蔬菜类 144g 品牌B	03-028	3	2	1	盒	711.37	2025-02-07 09:39:23	2025-03-16 09:39:23	t	update	2025-02-14 01:04:24.450574	\N
36	205	饮料类 330g 品牌B	02-029	2	1	1	g	565.58	2025-02-07 09:39:23	2025-06-29 09:39:23	t	update	2025-02-14 01:04:24.454319	\N
37	206	蛋类产品 800g 品牌C	01-030	1	1	1	盒	877.40	2025-02-07 09:39:23	2025-04-16 09:39:23	f	update	2025-02-14 01:04:24.458506	\N
38	207	饮料类 586g 品牌A	02-031	2	3	1	瓶	729.51	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.461901	\N
39	208	蛋类产品 231g 品牌A	01-032	1	3	1	箱	613.55	2025-02-07 09:39:23	2025-07-28 09:39:23	f	update	2025-02-14 01:04:24.465336	\N
40	209	蛋类产品 528g 品牌A	01-033	1	1	1	瓶	891.85	2025-02-07 09:39:23	2025-05-24 09:39:23	f	update	2025-02-14 01:04:24.469879	\N
41	210	蛋类产品 658g 品牌A	01-034	1	1	1	l	207.92	2025-02-07 09:39:23	2025-09-04 09:39:23	f	update	2025-02-14 01:04:24.474557	\N
42	211	蛋类产品 822g 品牌B	01-035	1	2	1	ml	780.00	2025-02-07 09:39:00	2025-08-13 09:39:00	t	update	2025-02-14 01:04:24.478491	\N
43	212	蛋类产品 628g 品牌B	01-036	1	1	1	ml	293.22	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.481608	\N
44	213	蛋类产品 553g 品牌B	01-037	1	2	1	盒	774.73	2025-02-07 09:39:23	2025-09-27 09:39:23	f	update	2025-02-14 01:04:24.48459	\N
45	214	蛋类产品 639g 品牌C	01-038	1	1	1	包	921.13	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.487779	\N
46	215	水果蔬菜类 749g 品牌C	03-039	3	2	1	件	755.11	2025-02-07 09:39:23	2025-03-16 09:39:23	f	update	2025-02-14 01:04:24.490844	\N
47	216	水果蔬菜类 258g 品牌B	03-040	3	2	1	件	267.11	2025-02-07 09:39:23	2025-09-17 09:39:23	f	update	2025-02-14 01:04:24.493538	\N
48	217	蛋类产品 427g 品牌B	01-041	1	1	1	kg	674.44	2025-02-07 09:39:23	2025-06-06 09:39:23	f	update	2025-02-14 01:04:24.496821	\N
49	218	水果蔬菜类 919g 品牌C	03-042	3	1	1	件	943.94	2025-02-07 09:39:23	2025-12-27 09:39:23	t	update	2025-02-14 01:04:24.500057	\N
50	219	蛋类产品 290g 品牌A	01-043	1	2	1	l	821.36	2025-02-07 09:39:23	2026-01-29 09:39:23	f	update	2025-02-14 01:04:24.503381	\N
51	220	饮料类 137g 品牌A	02-044	2	2	1	l	24.41	2025-02-07 09:39:23	2025-08-19 09:39:23	f	update	2025-02-14 01:04:24.50779	\N
52	221	饮料类 856g 品牌C	02-045	2	1	1	kg	239.45	2025-02-07 09:39:23	2025-05-08 09:39:23	f	update	2025-02-14 01:04:24.51151	\N
53	222	饮料类 578g 品牌B	02-046	2	2	1	瓶	774.19	2025-02-07 09:39:23	2025-05-17 09:39:23	t	update	2025-02-14 01:04:24.514916	\N
54	223	蛋类产品 750g 品牌A	01-047	1	2	1	个	500.00	2025-02-07 09:39:00	2025-06-27 09:39:00	f	update	2025-02-14 01:04:24.518398	\N
55	224	蛋类产品 490g 品牌B	01-048	1	2	1	kg	478.82	2025-02-07 09:39:23	2025-07-19 09:39:23	f	update	2025-02-14 01:04:24.521394	\N
56	225	饮料类 601g 品牌C	02-049	2	1	1	个	423.78	2025-02-07 09:39:23	2025-11-14 09:39:23	t	update	2025-02-14 01:04:24.524776	\N
57	226	水果蔬菜类 760g 品牌B	03-050	3	2	1	包	580.76	2025-02-07 09:39:23	2025-10-28 09:39:23	t	update	2025-02-14 01:04:24.52827	\N
58	227	水果蔬菜类 220g 品牌A	03-051	3	3	1	件	134.68	2025-02-07 09:39:23	2025-04-30 09:39:23	t	update	2025-02-14 01:04:24.531161	\N
59	228	饮料类 516g 品牌C	02-052	2	1	1	件	267.29	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.534926	\N
60	229	蛋类产品 523g 品牌C	01-053	1	3	1	个	341.89	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.539334	\N
61	230	饮料类 917g 品牌B	02-054	2	3	1	包	828.56	2025-02-07 09:39:23	2025-09-19 09:39:23	t	update	2025-02-14 01:04:24.543082	\N
65	234	蛋类产品 264g 品牌A	01-058	1	2	1	g	124.55	2025-02-07 09:39:23	2025-03-23 09:39:23	t	update	2025-02-14 01:04:24.559561	\N
69	238	饮料类 681g 品牌C	02-062	2	1	1	ml	293.15	2025-02-07 09:39:23	2025-11-24 09:39:23	t	update	2025-02-14 01:04:24.571617	\N
73	242	饮料类 838g 品牌C	02-066	2	2	1	ml	368.36	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.583738	\N
77	246	蛋类产品 336g 品牌A	01-070	1	1	1	kg	343.85	2025-02-07 09:39:23	2025-08-10 09:39:23	f	update	2025-02-14 01:04:24.595806	\N
81	250	水果蔬菜类 359g 品牌B	03-074	3	3	1	盒	822.53	2025-02-07 09:39:23	2025-10-11 09:39:23	t	update	2025-02-14 01:04:24.606151	\N
85	254	水果蔬菜类 614g 品牌B	03-078	3	3	1	瓶	87.45	2025-02-07 09:39:23	2025-12-27 09:39:23	f	update	2025-02-14 01:04:24.618703	\N
89	258	蛋类产品 347g 品牌C	01-082	1	1	1	ml	956.92	2025-02-07 09:39:23	2026-01-08 09:39:23	f	update	2025-02-14 01:04:24.629588	\N
93	262	饮料类 176g 品牌C	02-086	2	3	1	l	556.10	2025-02-07 09:39:23	2025-04-29 09:39:23	t	update	2025-02-14 01:04:24.640045	\N
97	266	蛋类产品 424g 品牌C	01-090	1	1	1	ml	320.07	2025-02-07 09:39:23	2025-08-08 09:39:23	t	update	2025-02-14 01:04:24.652522	\N
101	270	水果蔬菜类 138g 品牌C	03-094	3	1	1	g	496.32	2025-02-07 09:39:23	2026-01-23 09:39:23	t	update	2025-02-14 01:04:24.664992	\N
105	274	水果蔬菜类 126g 品牌A	03-098	3	1	1	ml	710.37	2025-02-07 09:39:23	2025-05-03 09:39:23	f	update	2025-02-14 01:04:24.676808	\N
62	231	蛋类产品 602g 品牌B	01-055	1	2	1	l	12.53	2025-02-07 09:39:23	2025-11-30 09:39:23	t	update	2025-02-14 01:04:24.549022	\N
66	235	饮料类 122g 品牌B	02-059	2	3	1	盒	320.48	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.562899	\N
70	239	饮料类 782g 品牌B	02-063	2	3	1	kg	542.32	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.574755	\N
74	243	蛋类产品 884g 品牌C	01-067	1	3	1	l	134.86	2025-02-07 09:39:23	2025-09-19 09:39:23	f	update	2025-02-14 01:04:24.58644	\N
78	247	蛋类产品 769g 品牌A	01-071	1	3	1	箱	589.03	2025-02-07 09:39:23	2025-08-25 09:39:23	f	update	2025-02-14 01:04:24.598044	\N
82	251	蛋类产品 875g 品牌B	01-075	1	2	1	ml	269.31	2025-02-07 09:39:23	2025-05-15 09:39:23	f	update	2025-02-14 01:04:24.609183	\N
86	255	饮料类 809g 品牌A	02-079	2	2	1	盒	177.93	2025-02-07 09:39:23	2025-05-12 09:39:23	f	update	2025-02-14 01:04:24.62122	\N
90	259	水果蔬菜类 195g 品牌B	03-083	3	3	1	瓶	402.20	2025-02-07 09:39:23	2025-09-02 09:39:23	f	update	2025-02-14 01:04:24.631694	\N
94	263	蛋类产品 643g 品牌B	01-087	1	3	1	kg	859.97	2025-02-07 09:39:23	2026-02-04 09:39:23	t	update	2025-02-14 01:04:24.643584	\N
98	267	饮料类 725g 品牌B	02-091	2	3	1	包	665.68	2025-02-07 09:39:23	2025-04-27 09:39:23	f	update	2025-02-14 01:04:24.656464	\N
102	271	水果蔬菜类 743g 品牌A	03-095	3	3	1	g	289.58	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.667518	\N
106	275	水果蔬菜类 898g 品牌C	03-099	3	2	1	ml	987.22	2025-02-07 09:39:23	2025-04-05 09:39:23	f	update	2025-02-14 01:04:24.679648	\N
63	232	蛋类产品 457g 品牌B	01-056	1	1	1	ml	83.97	2025-02-07 09:39:23	2025-04-20 09:39:23	f	update	2025-02-14 01:04:24.552703	\N
67	236	水果蔬菜类 229g 品牌A	03-060	3	3	1	盒	346.04	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-02-14 01:04:24.565621	\N
71	240	蛋类产品 818g 品牌B	01-064	1	3	1	盒	141.77	2025-02-07 09:39:23	2025-12-08 09:39:23	f	update	2025-02-14 01:04:24.577931	\N
75	244	水果蔬菜类 377g 品牌B	03-068	3	2	1	瓶	691.33	2025-02-07 09:39:23	2026-01-20 09:39:23	f	update	2025-02-14 01:04:24.589202	\N
79	248	水果蔬菜类 500g 品牌A	03-072	3	3	1	盒	977.46	2025-02-07 09:39:23	2026-01-09 09:39:23	f	update	2025-02-14 01:04:24.600747	\N
83	252	蛋类产品 299g 品牌C	01-076	1	3	1	包	60.90	2025-02-07 09:39:23	2025-05-21 09:39:23	f	update	2025-02-14 01:04:24.612447	\N
87	256	蛋类产品 497g 品牌A	01-080	1	2	1	件	118.16	2025-02-07 09:39:23	2025-06-03 09:39:23	t	update	2025-02-14 01:04:24.623927	\N
91	260	饮料类 341g 品牌C	02-084	2	1	1	箱	136.09	2025-02-07 09:39:23	2025-09-09 09:39:23	t	update	2025-02-14 01:04:24.634427	\N
95	264	水果蔬菜类 185g 品牌C	03-088	3	1	1	ml	465.14	2025-02-07 09:39:23	2025-03-27 09:39:23	f	update	2025-02-14 01:04:24.64679	\N
99	268	蛋类产品 903g 品牌C	01-092	1	1	1	ml	381.89	2025-02-07 09:39:23	2025-03-25 09:39:23	t	update	2025-02-14 01:04:24.659398	\N
103	272	水果蔬菜类 821g 品牌A	03-096	3	1	1	包	712.94	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.670615	\N
107	276	饮料类 506g 品牌A	02-100	2	3	1	ml	517.67	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.682536	\N
64	233	水果蔬菜类 330g 品牌A	03-057	3	1	1	kg	700.00	2025-02-07 09:39:00	2025-04-07 09:39:00	f	update	2025-02-14 01:04:24.55647	\N
68	237	蛋类产品 432g 品牌B	01-061	1	1	1	盒	727.60	2025-02-07 09:39:23	2025-07-08 09:39:23	t	update	2025-02-14 01:04:24.568731	\N
72	241	水果蔬菜类 760g 品牌C	03-065	3	1	1	件	140.26	2025-02-07 09:39:23	2025-07-21 09:39:23	t	update	2025-02-14 01:04:24.580795	\N
76	245	水果蔬菜类 764g 品牌B	03-069	3	1	1	瓶	394.57	2025-02-07 09:39:23	2025-03-29 09:39:23	t	update	2025-02-14 01:04:24.592589	\N
80	249	水果蔬菜类 225g 品牌A	03-073	3	2	1	个	826.37	2025-02-07 09:39:23	2025-09-15 09:39:23	f	update	2025-02-14 01:04:24.603092	\N
84	253	饮料类 545g 品牌B	02-077	2	1	1	ml	137.00	2025-02-07 09:39:23	2025-09-17 09:39:23	t	update	2025-02-14 01:04:24.615884	\N
88	257	水果蔬菜类 167g 品牌B	03-081	3	1	1	盒	787.19	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.626871	\N
92	261	饮料类 711g 品牌C	02-085	2	2	1	盒	55.05	2025-02-07 09:39:23	2025-09-02 09:39:23	t	update	2025-02-14 01:04:24.63706	\N
96	265	饮料类 112g 品牌A	02-089	2	3	1	箱	772.29	2025-02-07 09:39:23	\N	t	update	2025-02-14 01:04:24.649596	\N
100	269	水果蔬菜类 855g 品牌A	03-093	3	2	1	ml	641.78	2025-02-07 09:39:23	\N	f	update	2025-02-14 01:04:24.662675	\N
104	273	水果蔬菜类 300g 品牌A	03-097	3	1	1	l	893.81	2025-02-07 09:39:23	2025-05-04 09:39:23	t	update	2025-02-14 01:04:24.673582	\N
108	275	水果蔬菜类 898g 品牌C	03-099	3	2	3	ml	987.22	2025-02-07 09:39:23	2025-04-05 09:39:23	f	update	2025-02-14 01:05:36.105089	\N
109	275	水果蔬菜类 898g 品牌C	03-099	3	2	3	ml	1000.00	2025-02-07 09:39:00	2025-04-05 09:39:00	f	update	2025-02-14 01:06:05.456654	\N
110	287	EGG WHITE PASTEURIZED FRZ	99PRD011027	1	1	1	个	8000.00	\N	\N	t	update	2025-02-28 02:16:16.237736	\N
111	285	BUTTER UNSALTED 82%BF 1 LB	99PRD010725	1	1	1	个	36000.00	\N	\N	t	update	2025-02-28 02:16:32.987044	\N
112	288	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	99PRD011031	1	1	1	个	9000.00	\N	\N	t	update	2025-02-28 02:18:28.058559	\N
113	291	BERRY BLUEBERRY 12X6 OZ	99PRD010692	1	1	1	个	4180.00	\N	\N	t	update	2025-03-01 13:35:22.852723	\N
114	177	蛋类产品 209g 品牌A	01-001	1	1	3	个	531.75	2025-02-07 09:39:23	2025-08-29 09:39:23	f	update	2025-03-01 13:36:56.284187	\N
115	178	蛋类产品 918g 品牌B	01-002	1	3	3	kg	784.60	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.291396	\N
116	179	蛋类产品 556g 品牌C	01-003	1	1	3	ml	158.76	2025-02-07 09:39:23	2025-06-15 09:39:23	t	update	2025-03-01 13:36:56.297806	\N
117	180	蛋类产品 490g 品牌C	01-004	1	3	3	l	673.68	2025-02-07 09:39:23	2026-02-01 09:39:23	t	update	2025-03-01 13:36:56.305046	\N
118	181	蛋类产品 664g 品牌A	01-005	1	3	3	l	353.87	2025-02-07 09:39:23	2025-05-10 09:39:23	f	update	2025-03-01 13:36:56.309799	\N
119	182	蛋类产品 794g 品牌A	01-006	1	1	3	盒	276.56	2025-02-07 09:39:23	2025-12-25 09:39:23	t	update	2025-03-01 13:36:56.31294	\N
120	183	水果蔬菜类 641g 品牌C	03-007	3	2	3	瓶	662.83	2025-02-07 09:39:23	2025-06-21 09:39:23	t	update	2025-03-01 13:36:56.316307	\N
121	184	水果蔬菜类 812g 品牌A	03-008	3	3	3	件	183.60	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.318832	\N
122	185	水果蔬菜类 267g 品牌C	03-009	3	1	3	包	976.63	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.321586	\N
123	186	水果蔬菜类 194g 品牌B	03-010	3	2	3	kg	182.65	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-03-01 13:36:56.324284	\N
124	187	蛋类产品 684g 品牌A	01-011	1	3	3	盒	844.72	2025-02-07 09:39:23	2025-05-20 09:39:23	f	update	2025-03-01 13:36:56.326982	\N
125	188	饮料类 374g 品牌A	02-012	2	3	3	件	888.36	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.329063	\N
126	189	饮料类 533g 品牌B	02-013	2	3	3	包	429.55	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.331384	\N
127	190	蛋类产品 924g 品牌B	01-014	1	2	3	包	778.44	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.334013	\N
128	191	饮料类 934g 品牌A	02-015	2	1	3	g	237.58	2025-02-07 09:39:23	2025-06-06 09:39:23	t	update	2025-03-01 13:36:56.336619	\N
129	192	饮料类 285g 品牌A	02-016	2	3	3	件	612.29	2025-02-07 09:39:23	2025-07-12 09:39:23	t	update	2025-03-01 13:36:56.338917	\N
130	193	饮料类 191g 品牌A	02-017	2	2	3	箱	661.36	2025-02-07 09:39:23	2025-03-18 09:39:23	t	update	2025-03-01 13:36:56.341054	\N
131	194	水果蔬菜类 812g 品牌B	03-018	3	3	3	瓶	696.86	2025-02-07 09:39:23	2026-02-06 09:39:23	f	update	2025-03-01 13:36:56.343163	\N
132	195	水果蔬菜类 753g 品牌B	03-019	3	2	3	个	211.96	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.345741	\N
133	196	水果蔬菜类 666g 品牌A	03-020	3	3	3	件	387.40	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.348434	\N
134	197	蛋类产品 109g 品牌C	01-021	1	3	3	包	870.30	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.351319	\N
135	198	水果蔬菜类 250g 品牌C	03-022	3	1	3	g	656.21	2025-02-07 09:39:23	2025-07-25 09:39:23	t	update	2025-03-01 13:36:56.353858	\N
136	199	蛋类产品 782g 品牌B	01-023	1	1	3	l	481.05	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-03-01 13:36:56.356567	\N
137	200	饮料类 698g 品牌A	02-024	2	1	3	g	48.61	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.358904	\N
138	201	水果蔬菜类 169g 品牌B	03-025	3	1	3	包	249.38	2025-02-07 09:39:23	2025-03-13 09:39:23	f	update	2025-03-01 13:36:56.361255	\N
139	202	饮料类 235g 品牌C	02-026	2	1	3	个	721.65	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.363028	\N
140	203	水果蔬菜类 616g 品牌B	03-027	3	3	3	ml	232.90	2025-02-07 09:39:23	2025-06-11 09:39:23	f	update	2025-03-01 13:36:56.365529	\N
141	204	水果蔬菜类 144g 品牌B	03-028	3	2	3	盒	711.37	2025-02-07 09:39:23	2025-03-16 09:39:23	t	update	2025-03-01 13:36:56.367964	\N
142	205	饮料类 330g 品牌B	02-029	2	1	3	g	565.58	2025-02-07 09:39:23	2025-06-29 09:39:23	t	update	2025-03-01 13:36:56.370407	\N
143	206	蛋类产品 800g 品牌C	01-030	1	1	3	盒	877.40	2025-02-07 09:39:23	2025-04-16 09:39:23	f	update	2025-03-01 13:36:56.372465	\N
144	207	饮料类 586g 品牌A	02-031	2	3	3	瓶	729.51	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.375024	\N
145	208	蛋类产品 231g 品牌A	01-032	1	3	3	箱	613.55	2025-02-07 09:39:23	2025-07-28 09:39:23	f	update	2025-03-01 13:36:56.377185	\N
146	209	蛋类产品 528g 品牌A	01-033	1	1	3	瓶	891.85	2025-02-07 09:39:23	2025-05-24 09:39:23	f	update	2025-03-01 13:36:56.379258	\N
147	210	蛋类产品 658g 品牌A	01-034	1	1	3	l	207.92	2025-02-07 09:39:23	2025-09-04 09:39:23	f	update	2025-03-01 13:36:56.381796	\N
148	211	蛋类产品 822g 品牌B	01-035	1	2	3	ml	529.45	2025-02-07 09:39:23	2025-08-13 09:39:23	t	update	2025-03-01 13:36:56.384583	\N
149	212	蛋类产品 628g 品牌B	01-036	1	1	3	ml	293.22	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.386689	\N
150	213	蛋类产品 553g 品牌B	01-037	1	2	3	盒	774.73	2025-02-07 09:39:23	2025-09-27 09:39:23	f	update	2025-03-01 13:36:56.389018	\N
151	214	蛋类产品 639g 品牌C	01-038	1	1	3	包	921.13	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.391369	\N
152	215	水果蔬菜类 749g 品牌C	03-039	3	2	3	件	755.11	2025-02-07 09:39:23	2025-03-16 09:39:23	f	update	2025-03-01 13:36:56.393383	\N
153	216	水果蔬菜类 258g 品牌B	03-040	3	2	3	件	267.11	2025-02-07 09:39:23	2025-09-17 09:39:23	f	update	2025-03-01 13:36:56.39539	\N
154	217	蛋类产品 427g 品牌B	01-041	1	1	3	kg	674.44	2025-02-07 09:39:23	2025-06-06 09:39:23	f	update	2025-03-01 13:36:56.398564	\N
155	218	水果蔬菜类 919g 品牌C	03-042	3	1	3	件	943.94	2025-02-07 09:39:23	2025-12-27 09:39:23	t	update	2025-03-01 13:36:56.400951	\N
156	219	蛋类产品 290g 品牌A	01-043	1	2	3	l	821.36	2025-02-07 09:39:23	2026-01-29 09:39:23	f	update	2025-03-01 13:36:56.403219	\N
157	220	饮料类 137g 品牌A	02-044	2	2	3	l	24.41	2025-02-07 09:39:23	2025-08-19 09:39:23	f	update	2025-03-01 13:36:56.405152	\N
161	224	蛋类产品 490g 品牌B	01-048	1	2	3	kg	478.82	2025-02-07 09:39:23	2025-07-19 09:39:23	f	update	2025-03-01 13:36:56.417632	\N
165	228	饮料类 516g 品牌C	02-052	2	1	3	件	267.29	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.426708	\N
169	232	蛋类产品 457g 品牌B	01-056	1	1	3	ml	83.97	2025-02-07 09:39:23	2025-04-20 09:39:23	f	update	2025-03-01 13:36:56.434868	\N
173	236	水果蔬菜类 229g 品牌A	03-060	3	3	3	盒	346.04	2025-02-07 09:39:23	2025-11-17 09:39:23	f	update	2025-03-01 13:36:56.443343	\N
177	240	蛋类产品 818g 品牌B	01-064	1	3	3	盒	141.77	2025-02-07 09:39:23	2025-12-08 09:39:23	f	update	2025-03-01 13:36:56.454205	\N
181	244	水果蔬菜类 377g 品牌B	03-068	3	2	3	瓶	691.33	2025-02-07 09:39:23	2026-01-20 09:39:23	f	update	2025-03-01 13:36:56.464976	\N
185	248	水果蔬菜类 500g 品牌A	03-072	3	3	3	盒	977.46	2025-02-07 09:39:23	2026-01-09 09:39:23	f	update	2025-03-01 13:36:56.473286	\N
189	252	蛋类产品 299g 品牌C	01-076	1	3	3	包	60.90	2025-02-07 09:39:23	2025-05-21 09:39:23	f	update	2025-03-01 13:36:56.483649	\N
193	256	蛋类产品 497g 品牌A	01-080	1	2	3	件	118.16	2025-02-07 09:39:23	2025-06-03 09:39:23	t	update	2025-03-01 13:36:56.494135	\N
197	260	饮料类 341g 品牌C	02-084	2	1	3	箱	136.09	2025-02-07 09:39:23	2025-09-09 09:39:23	t	update	2025-03-01 13:36:56.50375	\N
201	264	水果蔬菜类 185g 品牌C	03-088	3	1	3	ml	465.14	2025-02-07 09:39:23	2025-03-27 09:39:23	f	update	2025-03-01 13:36:56.525139	\N
205	268	蛋类产品 903g 品牌C	01-092	1	1	3	ml	381.89	2025-02-07 09:39:23	2025-03-25 09:39:23	t	update	2025-03-01 13:36:56.533962	\N
209	272	水果蔬菜类 821g 品牌A	03-096	3	1	3	包	712.94	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.542558	\N
213	276	饮料类 506g 品牌A	02-100	2	3	3	ml	517.67	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.552066	\N
158	221	饮料类 856g 品牌C	02-045	2	1	3	kg	239.45	2025-02-07 09:39:23	2025-05-08 09:39:23	f	update	2025-03-01 13:36:56.409468	\N
162	225	饮料类 601g 品牌C	02-049	2	1	3	个	423.78	2025-02-07 09:39:23	2025-11-14 09:39:23	t	update	2025-03-01 13:36:56.420071	\N
166	229	蛋类产品 523g 品牌C	01-053	1	3	3	个	341.89	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.428362	\N
170	233	水果蔬菜类 330g 品牌A	03-057	3	1	3	kg	856.40	2025-02-07 09:39:23	2025-04-07 09:39:23	f	update	2025-03-01 13:36:56.436744	\N
174	237	蛋类产品 432g 品牌B	01-061	1	1	3	盒	727.60	2025-02-07 09:39:23	2025-07-08 09:39:23	t	update	2025-03-01 13:36:56.445534	\N
178	241	水果蔬菜类 760g 品牌C	03-065	3	1	3	件	140.26	2025-02-07 09:39:23	2025-07-21 09:39:23	t	update	2025-03-01 13:36:56.457371	\N
182	245	水果蔬菜类 764g 品牌B	03-069	3	1	3	瓶	394.57	2025-02-07 09:39:23	2025-03-29 09:39:23	t	update	2025-03-01 13:36:56.467241	\N
186	249	水果蔬菜类 225g 品牌A	03-073	3	2	3	个	826.37	2025-02-07 09:39:23	2025-09-15 09:39:23	f	update	2025-03-01 13:36:56.47564	\N
190	253	饮料类 545g 品牌B	02-077	2	1	3	ml	137.00	2025-02-07 09:39:23	2025-09-17 09:39:23	t	update	2025-03-01 13:36:56.4864	\N
194	257	水果蔬菜类 167g 品牌B	03-081	3	1	3	盒	787.19	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.496169	\N
198	261	饮料类 711g 品牌C	02-085	2	2	3	盒	55.05	2025-02-07 09:39:23	2025-09-02 09:39:23	t	update	2025-03-01 13:36:56.506065	\N
202	265	饮料类 112g 品牌A	02-089	2	3	3	箱	772.29	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.527127	\N
206	269	水果蔬菜类 855g 品牌A	03-093	3	2	3	ml	641.78	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.53607	\N
210	273	水果蔬菜类 300g 品牌A	03-097	3	1	3	l	893.81	2025-02-07 09:39:23	2025-05-04 09:39:23	t	update	2025-03-01 13:36:56.544732	\N
159	222	饮料类 578g 品牌B	02-046	2	2	3	瓶	774.19	2025-02-07 09:39:23	2025-05-17 09:39:23	t	update	2025-03-01 13:36:56.412015	\N
163	226	水果蔬菜类 760g 品牌B	03-050	3	2	3	包	580.76	2025-02-07 09:39:23	2025-10-28 09:39:23	t	update	2025-03-01 13:36:56.422362	\N
167	230	饮料类 917g 品牌B	02-054	2	3	3	包	828.56	2025-02-07 09:39:23	2025-09-19 09:39:23	t	update	2025-03-01 13:36:56.430528	\N
171	234	蛋类产品 264g 品牌A	01-058	1	2	3	g	124.55	2025-02-07 09:39:23	2025-03-23 09:39:23	t	update	2025-03-01 13:36:56.438675	\N
175	238	饮料类 681g 品牌C	02-062	2	1	3	ml	293.15	2025-02-07 09:39:23	2025-11-24 09:39:23	t	update	2025-03-01 13:36:56.448613	\N
179	242	饮料类 838g 品牌C	02-066	2	2	3	ml	368.36	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.460029	\N
183	246	蛋类产品 336g 品牌A	01-070	1	1	3	kg	343.85	2025-02-07 09:39:23	2025-08-10 09:39:23	f	update	2025-03-01 13:36:56.469333	\N
187	250	水果蔬菜类 359g 品牌B	03-074	3	3	3	盒	822.53	2025-02-07 09:39:23	2025-10-11 09:39:23	t	update	2025-03-01 13:36:56.4778	\N
191	254	水果蔬菜类 614g 品牌B	03-078	3	3	3	瓶	87.45	2025-02-07 09:39:23	2025-12-27 09:39:23	f	update	2025-03-01 13:36:56.488837	\N
195	258	蛋类产品 347g 品牌C	01-082	1	1	3	ml	956.92	2025-02-07 09:39:23	2026-01-08 09:39:23	f	update	2025-03-01 13:36:56.498615	\N
199	262	饮料类 176g 品牌C	02-086	2	3	3	l	556.10	2025-02-07 09:39:23	2025-04-29 09:39:23	t	update	2025-03-01 13:36:56.520309	\N
203	266	蛋类产品 424g 品牌C	01-090	1	1	3	ml	320.07	2025-02-07 09:39:23	2025-08-08 09:39:23	t	update	2025-03-01 13:36:56.529721	\N
207	270	水果蔬菜类 138g 品牌C	03-094	3	1	3	g	496.32	2025-02-07 09:39:23	2026-01-23 09:39:23	t	update	2025-03-01 13:36:56.53842	\N
211	274	水果蔬菜类 126g 品牌A	03-098	3	1	3	ml	710.37	2025-02-07 09:39:23	2025-05-03 09:39:23	f	update	2025-03-01 13:36:56.547029	\N
160	223	蛋类产品 750g 品牌A	01-047	1	2	3	个	412.63	2025-02-07 09:39:23	2025-06-27 09:39:23	f	update	2025-03-01 13:36:56.414322	\N
164	227	水果蔬菜类 220g 品牌A	03-051	3	3	3	件	134.68	2025-02-07 09:39:23	2025-04-30 09:39:23	t	update	2025-03-01 13:36:56.424944	\N
168	231	蛋类产品 602g 品牌B	01-055	1	2	3	l	12.53	2025-02-07 09:39:23	2025-11-30 09:39:23	t	update	2025-03-01 13:36:56.432743	\N
172	235	饮料类 122g 品牌B	02-059	2	3	3	盒	320.48	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.440916	\N
176	239	饮料类 782g 品牌B	02-063	2	3	3	kg	542.32	2025-02-07 09:39:23	\N	t	update	2025-03-01 13:36:56.451143	\N
180	243	蛋类产品 884g 品牌C	01-067	1	3	3	l	134.86	2025-02-07 09:39:23	2025-09-19 09:39:23	f	update	2025-03-01 13:36:56.462795	\N
184	247	蛋类产品 769g 品牌A	01-071	1	3	3	箱	589.03	2025-02-07 09:39:23	2025-08-25 09:39:23	f	update	2025-03-01 13:36:56.471256	\N
188	251	蛋类产品 875g 品牌B	01-075	1	2	3	ml	269.31	2025-02-07 09:39:23	2025-05-15 09:39:23	f	update	2025-03-01 13:36:56.480634	\N
192	255	饮料类 809g 品牌A	02-079	2	2	3	盒	177.93	2025-02-07 09:39:23	2025-05-12 09:39:23	f	update	2025-03-01 13:36:56.491793	\N
196	259	水果蔬菜类 195g 品牌B	03-083	3	3	3	瓶	402.20	2025-02-07 09:39:23	2025-09-02 09:39:23	f	update	2025-03-01 13:36:56.501435	\N
200	263	蛋类产品 643g 品牌B	01-087	1	3	3	kg	859.97	2025-02-07 09:39:23	2026-02-04 09:39:23	t	update	2025-03-01 13:36:56.522768	\N
204	267	饮料类 725g 品牌B	02-091	2	3	3	包	665.68	2025-02-07 09:39:23	2025-04-27 09:39:23	f	update	2025-03-01 13:36:56.531985	\N
208	271	水果蔬菜类 743g 品牌A	03-095	3	3	3	g	289.58	2025-02-07 09:39:23	\N	f	update	2025-03-01 13:36:56.540391	\N
212	275	水果蔬菜类 898g 品牌C	03-099	3	2	3	ml	1200.00	2025-02-07 09:39:00	2025-04-05 09:39:00	f	update	2025-03-01 13:36:56.549936	\N
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, name, code, country_id, category_id, unit, price, status, created_at, updated_at, supplier_id, effective_from, effective_to) FROM stdin;
304	定制饮品用品-1号	001-002-001	3	2	件	8288.99	t	2025-02-11 00:37:23.721602	2025-02-11 00:37:23.721604	1	2025-02-11 00:37:23.720876	2025-12-15 00:37:23.720876
305	标准肉类组件-2号	001-003-002	1	3	件	8356.40	t	2025-02-11 00:37:23.727595	2025-02-11 00:37:23.727596	1	2025-02-11 00:37:23.726952	2025-10-09 00:37:23.726952
233	水果蔬菜类 330g 品牌A	03-057	1	3	kg	856.40	f	2025-02-07 09:47:41.555746	2025-03-01 13:36:56.436509	4	2025-02-07 09:39:23	2025-04-07 09:39:23
190	蛋类产品 924g 品牌B	01-014	2	1	包	778.44	f	2025-02-07 09:47:41.471164	2025-03-01 13:36:56.333144	4	2025-02-07 09:39:23	\N
306	定制肉类装置-3号	001-003-003	1	3	盒	5137.84	t	2025-02-11 00:37:23.730495	2025-02-11 00:37:23.730496	1	2025-02-11 00:37:23.730043	2025-08-03 00:37:23.730043
201	水果蔬菜类 169g 品牌B	03-025	1	3	包	249.38	f	2025-02-07 09:47:41.493176	2025-03-01 13:36:56.360887	4	2025-02-07 09:39:23	2025-03-13 09:39:23
223	蛋类产品 750g 品牌A	01-047	2	1	个	412.63	f	2025-02-07 09:47:41.535885	2025-03-01 13:36:56.414096	4	2025-02-07 09:39:23	2025-06-27 09:39:23
307	精选蔬菜工具-4号	001-001-004	3	1	包	3936.18	t	2025-02-11 00:37:23.733154	2025-02-11 00:37:23.733155	1	2025-02-11 00:37:23.732717	2025-12-17 00:37:23.732717
308	高级蔬菜装置-5号	001-001-005	2	1	套	6455.11	t	2025-02-11 00:37:23.735147	2025-02-11 00:37:23.735149	1	2025-02-11 00:37:23.734653	2025-12-27 00:37:23.734653
309	豪华饮品设备-6号	001-002-006	3	2	组	9170.50	t	2025-02-11 00:37:23.737437	2025-02-11 00:37:23.737439	1	2025-02-11 00:37:23.737017	2025-05-11 00:37:23.737017
310	标准肉类配件-7号	001-003-007	1	3	组	2490.37	t	2025-02-11 00:37:23.739888	2025-02-11 00:37:23.739889	1	2025-02-11 00:37:23.739381	2025-05-16 00:37:23.739381
311	优质饮品零件-8号	001-002-008	2	2	件	4145.00	t	2025-02-11 00:37:23.742028	2025-02-11 00:37:23.74203	1	2025-02-11 00:37:23.741641	2025-04-16 00:37:23.741641
312	特制蔬菜用品-9号	001-001-009	1	1	盒	5084.25	t	2025-02-11 00:37:23.743884	2025-02-11 00:37:23.743885	1	2025-02-11 00:37:23.743541	2025-10-02 00:37:23.743541
313	优质饮品组件-10号	001-002-010	2	2	箱	3189.16	t	2025-02-11 00:37:23.746217	2025-02-11 00:37:23.746218	1	2025-02-11 00:37:23.745658	2026-01-21 00:37:23.745658
314	高级肉类装置-11号	001-003-011	1	3	盒	9264.26	t	2025-02-11 00:37:23.747487	2025-02-11 00:37:23.747488	1	2025-02-11 00:37:23.747161	2025-10-06 00:37:23.747161
315	优质肉类用品-12号	001-003-012	2	3	件	3893.01	t	2025-02-11 00:37:23.748886	2025-02-11 00:37:23.748887	1	2025-02-11 00:37:23.7486	2025-05-16 00:37:23.7486
316	优质肉类组件-13号	001-003-013	2	3	个	5927.10	t	2025-02-11 00:37:23.751156	2025-02-11 00:37:23.751157	1	2025-02-11 00:37:23.750829	2025-09-02 00:37:23.750829
317	豪华饮品配件-14号	001-002-014	2	2	个	5419.61	t	2025-02-11 00:37:23.752628	2025-02-11 00:37:23.75263	1	2025-02-11 00:37:23.752111	2026-02-07 00:37:23.752111
318	标准肉类零件-15号	001-003-015	3	3	箱	3893.09	t	2025-02-11 00:37:23.754303	2025-02-11 00:37:23.754304	1	2025-02-11 00:37:23.753879	2025-05-18 00:37:23.753879
319	特制肉类设备-16号	001-003-016	1	3	包	5949.62	t	2025-02-11 00:37:23.756446	2025-02-11 00:37:23.756448	1	2025-02-11 00:37:23.755984	2025-05-24 00:37:23.755984
320	精选蔬菜设备-17号	001-001-017	2	1	盒	2230.89	t	2025-02-11 00:37:23.758016	2025-02-11 00:37:23.758017	1	2025-02-11 00:37:23.757565	2026-02-05 00:37:23.757565
321	高级饮品零件-18号	001-002-018	2	2	包	905.30	t	2025-02-11 00:37:23.759441	2025-02-11 00:37:23.759443	1	2025-02-11 00:37:23.7591	2025-08-14 00:37:23.7591
322	高级蔬菜设备-19号	001-001-019	1	1	套	1630.69	t	2025-02-11 00:37:23.761837	2025-02-11 00:37:23.761838	1	2025-02-11 00:37:23.761287	2025-10-30 00:37:23.761287
323	专业肉类零件-20号	001-003-020	1	3	组	9486.13	t	2025-02-11 00:37:23.76369	2025-02-11 00:37:23.763692	1	2025-02-11 00:37:23.763186	2025-12-01 00:37:23.763186
324	优质饮品零件-1号	002-002-001	2	2	包	7419.93	t	2025-02-11 00:37:23.765578	2025-02-11 00:37:23.765579	2	2025-02-11 00:37:23.765133	2025-11-23 00:37:23.765133
325	特制肉类组件-2号	002-003-002	3	3	个	9355.36	t	2025-02-11 00:37:23.767454	2025-02-11 00:37:23.767455	2	2025-02-11 00:37:23.767155	2025-07-18 00:37:23.767155
326	豪华肉类装置-3号	002-003-003	1	3	包	2370.35	t	2025-02-11 00:37:23.769579	2025-02-11 00:37:23.76958	2	2025-02-11 00:37:23.769082	2025-05-13 00:37:23.769082
327	标准肉类材料-4号	002-003-004	1	3	箱	7464.20	t	2025-02-11 00:37:23.771122	2025-02-11 00:37:23.771123	2	2025-02-11 00:37:23.770701	2025-10-23 00:37:23.770701
328	优质蔬菜材料-5号	002-001-005	1	1	盒	9226.74	t	2025-02-11 00:37:23.773117	2025-02-11 00:37:23.77312	2	2025-02-11 00:37:23.772681	2026-01-27 00:37:23.772681
329	豪华饮品用品-6号	002-002-006	2	2	件	9314.81	t	2025-02-11 00:37:23.774506	2025-02-11 00:37:23.774507	2	2025-02-11 00:37:23.774106	2025-10-15 00:37:23.774106
330	特制饮品组件-7号	002-002-007	1	2	组	3144.57	t	2025-02-11 00:37:23.775959	2025-02-11 00:37:23.775959	2	2025-02-11 00:37:23.775628	2025-04-18 00:37:23.775628
331	优质饮品设备-8号	002-002-008	2	2	套	353.11	t	2025-02-11 00:37:23.777618	2025-02-11 00:37:23.777619	2	2025-02-11 00:37:23.777171	2025-09-27 00:37:23.777171
332	豪华肉类用品-9号	002-003-009	1	3	套	1065.11	t	2025-02-11 00:37:23.779448	2025-02-11 00:37:23.779449	2	2025-02-11 00:37:23.779089	2026-01-23 00:37:23.779089
333	专业蔬菜零件-10号	002-001-010	2	1	盒	6442.84	t	2025-02-11 00:37:23.781582	2025-02-11 00:37:23.781583	2	2025-02-11 00:37:23.78114	2025-12-25 00:37:23.78114
334	特制蔬菜设备-11号	002-001-011	2	1	箱	5631.17	t	2025-02-11 00:37:23.783299	2025-02-11 00:37:23.7833	2	2025-02-11 00:37:23.78298	2025-04-03 00:37:23.78298
335	定制肉类工具-12号	002-003-012	1	3	个	5084.97	t	2025-02-11 00:37:23.78516	2025-02-11 00:37:23.785161	2	2025-02-11 00:37:23.784777	2025-09-04 00:37:23.784777
336	优质饮品装置-13号	002-002-013	2	2	套	5738.44	t	2025-02-11 00:37:23.786837	2025-02-11 00:37:23.786838	2	2025-02-11 00:37:23.786517	2025-06-26 00:37:23.786517
337	专业蔬菜设备-14号	002-001-014	2	1	包	4923.38	t	2025-02-11 00:37:23.788107	2025-02-11 00:37:23.788108	2	2025-02-11 00:37:23.787775	2025-06-01 00:37:23.787775
338	优质饮品配件-15号	002-002-015	3	2	箱	7054.02	t	2025-02-11 00:37:23.789695	2025-02-11 00:37:23.789695	2	2025-02-11 00:37:23.789361	2025-04-26 00:37:23.789361
339	特制蔬菜用品-16号	002-001-016	3	1	件	7887.81	t	2025-02-11 00:37:23.791053	2025-02-11 00:37:23.791054	2	2025-02-11 00:37:23.79078	2025-05-18 00:37:23.79078
340	豪华饮品用品-17号	002-002-017	3	2	件	7986.25	t	2025-02-11 00:37:23.792678	2025-02-11 00:37:23.792679	2	2025-02-11 00:37:23.792326	2025-11-27 00:37:23.792326
341	优质饮品组件-18号	002-002-018	1	2	盒	1312.46	t	2025-02-11 00:37:23.794307	2025-02-11 00:37:23.794308	2	2025-02-11 00:37:23.793939	2025-08-09 00:37:23.793939
342	高级饮品用品-19号	002-002-019	3	2	组	1824.98	t	2025-02-11 00:37:23.795849	2025-02-11 00:37:23.79585	2	2025-02-11 00:37:23.795475	2025-10-01 00:37:23.795475
343	高级饮品配件-20号	002-002-020	3	2	包	4700.01	t	2025-02-11 00:37:23.797856	2025-02-11 00:37:23.797857	2	2025-02-11 00:37:23.797443	2025-09-30 00:37:23.797443
344	优质蔬菜组件-1号	003-001-001	1	1	套	3521.61	t	2025-02-11 00:37:23.799751	2025-02-11 00:37:23.799752	3	2025-02-11 00:37:23.799379	2025-04-11 00:37:23.799379
345	特制蔬菜材料-2号	003-001-002	1	1	组	1379.31	t	2025-02-11 00:37:23.801492	2025-02-11 00:37:23.801493	3	2025-02-11 00:37:23.801061	2025-03-27 00:37:23.801061
346	精选肉类材料-3号	003-003-003	1	3	套	6546.70	t	2025-02-11 00:37:23.803121	2025-02-11 00:37:23.803121	3	2025-02-11 00:37:23.802753	2026-02-07 00:37:23.802753
347	精选饮品配件-4号	003-002-004	1	2	盒	5121.97	t	2025-02-11 00:37:23.804494	2025-02-11 00:37:23.804495	3	2025-02-11 00:37:23.804181	2025-07-02 00:37:23.804181
349	优质蔬菜组件-6号	003-001-006	2	1	个	3373.62	t	2025-02-11 00:37:23.809834	2025-02-11 00:37:23.809836	3	2025-02-11 00:37:23.809153	2025-04-08 00:37:23.809153
350	优质肉类组件-7号	003-003-007	3	3	箱	9477.27	t	2025-02-11 00:37:23.811984	2025-02-11 00:37:23.811985	3	2025-02-11 00:37:23.811463	2025-07-11 00:37:23.811463
351	特制饮品零件-8号	003-002-008	1	2	组	5058.23	t	2025-02-11 00:37:23.814053	2025-02-11 00:37:23.814054	3	2025-02-11 00:37:23.813702	2026-01-11 00:37:23.813702
352	专业蔬菜组件-9号	003-001-009	3	1	组	4280.55	t	2025-02-11 00:37:23.816166	2025-02-11 00:37:23.816167	3	2025-02-11 00:37:23.815752	2025-06-26 00:37:23.815752
353	标准饮品工具-10号	003-002-010	2	2	盒	3332.16	t	2025-02-11 00:37:23.81791	2025-02-11 00:37:23.817911	3	2025-02-11 00:37:23.817601	2025-05-21 00:37:23.817601
354	高级蔬菜零件-11号	003-001-011	1	1	盒	5312.26	t	2025-02-11 00:37:23.81981	2025-02-11 00:37:23.819811	3	2025-02-11 00:37:23.819455	2025-08-16 00:37:23.819455
355	精选蔬菜组件-12号	003-001-012	3	1	套	9996.81	t	2025-02-11 00:37:23.821032	2025-02-11 00:37:23.821032	3	2025-02-11 00:37:23.82075	2025-06-29 00:37:23.82075
356	优质肉类工具-13号	003-003-013	1	3	套	3384.08	t	2025-02-11 00:37:23.823042	2025-02-11 00:37:23.823043	3	2025-02-11 00:37:23.822638	2025-04-10 00:37:23.822638
357	定制肉类工具-14号	003-003-014	2	3	组	6001.38	t	2025-02-11 00:37:23.825035	2025-02-11 00:37:23.825036	3	2025-02-11 00:37:23.824595	2025-05-28 00:37:23.824595
358	优质蔬菜设备-15号	003-001-015	3	1	组	7620.37	t	2025-02-11 00:37:23.826663	2025-02-11 00:37:23.826664	3	2025-02-11 00:37:23.826277	2025-05-24 00:37:23.826277
211	蛋类产品 822g 品牌B	01-035	2	1	ml	529.45	t	2025-02-07 09:47:41.512679	2025-03-01 13:36:56.384329	4	2025-02-07 09:39:23	2025-08-13 09:39:23
277	测试产品1	P001	1	1	个	100.00	t	\N	\N	\N	\N	\N
278	测试产品2	P002	1	1	个	200.00	t	\N	\N	\N	\N	\N
279	测试产品3	P003	1	1	个	300.00	t	\N	\N	\N	\N	\N
359	优质蔬菜用品-16号	003-001-016	1	1	箱	7665.68	t	2025-02-11 00:37:23.828815	2025-02-11 00:37:23.828816	3	2025-02-11 00:37:23.827964	2025-09-17 00:37:23.827964
360	标准蔬菜用品-17号	003-001-017	1	1	包	7441.35	t	2025-02-11 00:37:23.830934	2025-02-11 00:37:23.830934	3	2025-02-11 00:37:23.830521	2025-09-04 00:37:23.830521
361	优质蔬菜设备-18号	003-001-018	1	1	件	3920.75	t	2025-02-11 00:37:23.834185	2025-02-11 00:37:23.834185	3	2025-02-11 00:37:23.833877	2025-05-02 00:37:23.833877
362	特制蔬菜工具-19号	003-001-019	2	1	组	3576.10	t	2025-02-11 00:37:23.835892	2025-02-11 00:37:23.835893	3	2025-02-11 00:37:23.835492	2025-04-07 00:37:23.835492
363	高级蔬菜用品-20号	003-001-020	1	1	箱	1648.18	t	2025-02-11 00:37:23.837121	2025-02-11 00:37:23.837121	3	2025-02-11 00:37:23.83685	2025-07-04 00:37:23.83685
280	CHEESE CAMEMBERT 8 OZ/250 GR	99PRD010787	1	1	个	5784.00	t	2025-02-10 06:23:09.301962	2025-02-10 06:23:09.301966	1	\N	\N
281	CHEESE GRUYERE SWISS	99PRD010800	1	1	个	47875.00	t	2025-02-10 06:23:09.304531	2025-02-10 06:23:09.304533	1	\N	\N
282	BEAN FRENCH	99PRD75951	1	1	个	1786.00	t	2025-02-10 06:23:09.307571	2025-02-10 06:23:09.307572	1	\N	\N
283	POTATO CHIPS FOR MINI BAR		1	1	个	2750.00	t	2025-02-10 06:38:32.361649	2025-02-10 06:38:32.361652	1	\N	\N
284	TOMATO CHERRY RED SMALL	99PRD012070	1	1	个	857.00	t	2025-02-10 06:38:32.389795	2025-02-10 06:38:32.389796	1	\N	\N
286	EGG YOLK SUGAR PASTEURIZED FRZ	99PRD011023	1	1	个	16284.00	t	2025-02-10 06:38:32.402643	2025-02-10 06:38:32.402647	1	\N	\N
289	WATER SPRING PET 500ML	99PRD010383	1	1	个	1350.00	t	2025-02-10 06:38:32.414238	2025-02-10 06:38:32.414239	1	\N	\N
290	MILK OAT UNSWEETENED 32 OZ	99PRD75912	1	1	个	2982.00	t	2025-02-10 06:38:32.421608	2025-02-10 06:38:32.421609	1	\N	\N
292	BERRY RASPBERRY	99PRD010693	1	1	个	6000.00	t	2025-02-10 06:38:32.429901	2025-02-10 06:38:32.429903	1	\N	\N
293	BERRY STRAWBERRY SMALL	99PRD010694	1	1	个	2700.00	t	2025-02-10 06:38:32.430995	2025-02-10 06:38:32.430996	1	\N	\N
294	CARROT JUMBO	99PRD010748	1	1	个	145.00	t	2025-02-10 06:38:32.431934	2025-02-10 06:38:32.431934	1	\N	\N
295	MELON HONEYDEW JUMBO 5-6CT/35L B	99PRD011389	1	1	个	600.00	t	2025-02-10 06:38:32.433627	2025-02-10 06:38:32.43363	1	\N	\N
296	MELON WATERMELON RED 65LB	99PRD011390	1	1	个	405.00	t	2025-02-10 06:38:32.446433	2025-02-10 06:38:32.446434	1	\N	\N
297	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	99PRD011458	1	1	个	1420.00	t	2025-02-10 06:38:32.44746	2025-02-10 06:38:32.447461	1	\N	\N
298	TOMATO 6 X 6 BULK PACK RED	99PRD012068	1	1	个	430.00	t	2025-02-10 06:38:32.44848	2025-02-10 06:38:32.448481	1	\N	\N
299	PINEAPPLE GOLDEN 5-6CT/25LB	99PRD24469	1	1	个	320.00	t	2025-02-10 06:38:32.449485	2025-02-10 06:38:32.449486	1	\N	\N
300	RICE JASMINE	99PRD011754	1	1	个	11975.00	t	2025-02-10 06:38:32.45691	2025-02-10 06:38:32.456911	1	\N	\N
287	EGG WHITE PASTEURIZED FRZ	99PRD011027	1	1	个	8000.00	t	2025-02-10 06:38:32.403767	2025-02-28 02:16:16.231543	4	2025-02-28 02:12:00	2025-05-09 11:16:00
285	BUTTER UNSALTED 82%BF 1 LB	99PRD010725	1	1	个	36000.00	t	2025-02-10 06:38:32.400887	2025-02-28 02:16:32.985004	1	2025-02-28 02:16:00	2025-06-26 11:16:00
288	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	99PRD011031	1	1	个	9000.00	t	2025-02-10 06:38:32.406063	2025-02-28 02:18:28.055361	4	2025-02-22 02:18:00	2025-02-24 11:18:00
291	BERRY BLUEBERRY 12X6 OZ	99PRD010692	1	1	个	4195.00	t	2025-02-10 06:38:32.428872	2025-03-01 13:35:22.841725	1	2025-03-01 13:35:00	2025-07-17 22:35:00
177	蛋类产品 209g 品牌A	01-001	1	1	个	531.75	f	2025-02-07 09:47:41.434543	2025-03-01 13:36:56.282945	4	2025-02-07 09:39:23	2025-08-29 09:39:23
364	测试产品	TEST01	1	1	个	100.00	t	2025-02-27 11:03:45.380474	2025-02-27 11:03:45.380477	1	\N	\N
183	水果蔬菜类 641g 品牌C	03-007	2	3	瓶	662.83	t	2025-02-07 09:47:41.456633	2025-03-01 13:36:56.315988	4	2025-02-07 09:39:23	2025-06-21 09:39:23
180	蛋类产品 490g 品牌C	01-004	3	1	l	673.68	t	2025-02-07 09:47:41.449246	2025-03-01 13:36:56.304183	4	2025-02-07 09:39:23	2026-02-01 09:39:23
181	蛋类产品 664g 品牌A	01-005	3	1	l	353.87	f	2025-02-07 09:47:41.45204	2025-03-01 13:36:56.309463	4	2025-02-07 09:39:23	2025-05-10 09:39:23
182	蛋类产品 794g 品牌A	01-006	1	1	盒	276.56	t	2025-02-07 09:47:41.454474	2025-03-01 13:36:56.312505	4	2025-02-07 09:39:23	2025-12-25 09:39:23
184	水果蔬菜类 812g 品牌A	03-008	3	3	件	183.60	t	2025-02-07 09:47:41.458391	2025-03-01 13:36:56.318489	4	2025-02-07 09:39:23	\N
185	水果蔬菜类 267g 品牌C	03-009	1	3	包	976.63	f	2025-02-07 09:47:41.460459	2025-03-01 13:36:56.321272	4	2025-02-07 09:39:23	\N
179	蛋类产品 556g 品牌C	01-003	1	1	ml	158.76	t	2025-02-07 09:47:41.446141	2025-03-01 13:36:56.296771	4	2025-02-07 09:39:23	2025-06-15 09:39:23
186	水果蔬菜类 194g 品牌B	03-010	2	3	kg	182.65	f	2025-02-07 09:47:41.462534	2025-03-01 13:36:56.323993	4	2025-02-07 09:39:23	2025-11-17 09:39:23
187	蛋类产品 684g 品牌A	01-011	3	1	盒	844.72	f	2025-02-07 09:47:41.464618	2025-03-01 13:36:56.326667	4	2025-02-07 09:39:23	2025-05-20 09:39:23
188	饮料类 374g 品牌A	02-012	3	2	件	888.36	t	2025-02-07 09:47:41.467124	2025-03-01 13:36:56.328716	4	2025-02-07 09:39:23	\N
189	饮料类 533g 品牌B	02-013	3	2	包	429.55	t	2025-02-07 09:47:41.4692	2025-03-01 13:36:56.331072	4	2025-02-07 09:39:23	\N
191	饮料类 934g 品牌A	02-015	1	2	g	237.58	t	2025-02-07 09:47:41.473152	2025-03-01 13:36:56.336386	4	2025-02-07 09:39:23	2025-06-06 09:39:23
192	饮料类 285g 品牌A	02-016	3	2	件	612.29	t	2025-02-07 09:47:41.475559	2025-03-01 13:36:56.338562	4	2025-02-07 09:39:23	2025-07-12 09:39:23
193	饮料类 191g 品牌A	02-017	2	2	箱	661.36	t	2025-02-07 09:47:41.477581	2025-03-01 13:36:56.340766	4	2025-02-07 09:39:23	2025-03-18 09:39:23
194	水果蔬菜类 812g 品牌B	03-018	3	3	瓶	696.86	f	2025-02-07 09:47:41.479485	2025-03-01 13:36:56.34288	4	2025-02-07 09:39:23	2026-02-06 09:39:23
195	水果蔬菜类 753g 品牌B	03-019	2	3	个	211.96	f	2025-02-07 09:47:41.481507	2025-03-01 13:36:56.345395	4	2025-02-07 09:39:23	\N
196	水果蔬菜类 666g 品牌A	03-020	3	3	件	387.40	t	2025-02-07 09:47:41.48349	2025-03-01 13:36:56.347978	4	2025-02-07 09:39:23	\N
197	蛋类产品 109g 品牌C	01-021	3	1	包	870.30	f	2025-02-07 09:47:41.485415	2025-03-01 13:36:56.350873	4	2025-02-07 09:39:23	\N
198	水果蔬菜类 250g 品牌C	03-022	1	3	g	656.21	t	2025-02-07 09:47:41.487326	2025-03-01 13:36:56.353628	4	2025-02-07 09:39:23	2025-07-25 09:39:23
199	蛋类产品 782g 品牌B	01-023	1	1	l	481.05	f	2025-02-07 09:47:41.489368	2025-03-01 13:36:56.356072	4	2025-02-07 09:39:23	2025-11-17 09:39:23
200	饮料类 698g 品牌A	02-024	1	2	g	48.61	f	2025-02-07 09:47:41.491316	2025-03-01 13:36:56.358575	4	2025-02-07 09:39:23	\N
202	饮料类 235g 品牌C	02-026	1	2	个	721.65	f	2025-02-07 09:47:41.495396	2025-03-01 13:36:56.362802	4	2025-02-07 09:39:23	\N
203	水果蔬菜类 616g 品牌B	03-027	3	3	ml	232.90	f	2025-02-07 09:47:41.497602	2025-03-01 13:36:56.365267	4	2025-02-07 09:39:23	2025-06-11 09:39:23
204	水果蔬菜类 144g 品牌B	03-028	2	3	盒	711.37	t	2025-02-07 09:47:41.499581	2025-03-01 13:36:56.367692	4	2025-02-07 09:39:23	2025-03-16 09:39:23
205	饮料类 330g 品牌B	02-029	1	2	g	565.58	t	2025-02-07 09:47:41.501481	2025-03-01 13:36:56.370189	4	2025-02-07 09:39:23	2025-06-29 09:39:23
206	蛋类产品 800g 品牌C	01-030	1	1	盒	877.40	f	2025-02-07 09:47:41.503311	2025-03-01 13:36:56.372214	4	2025-02-07 09:39:23	2025-04-16 09:39:23
207	饮料类 586g 品牌A	02-031	3	2	瓶	729.51	t	2025-02-07 09:47:41.505148	2025-03-01 13:36:56.374154	4	2025-02-07 09:39:23	\N
208	蛋类产品 231g 品牌A	01-032	3	1	箱	613.55	f	2025-02-07 09:47:41.506992	2025-03-01 13:36:56.376937	4	2025-02-07 09:39:23	2025-07-28 09:39:23
209	蛋类产品 528g 品牌A	01-033	1	1	瓶	891.85	f	2025-02-07 09:47:41.508816	2025-03-01 13:36:56.378935	4	2025-02-07 09:39:23	2025-05-24 09:39:23
210	蛋类产品 658g 品牌A	01-034	1	1	l	207.92	f	2025-02-07 09:47:41.510701	2025-03-01 13:36:56.381379	4	2025-02-07 09:39:23	2025-09-04 09:39:23
212	蛋类产品 628g 品牌B	01-036	1	1	ml	293.22	t	2025-02-07 09:47:41.514511	2025-03-01 13:36:56.386368	4	2025-02-07 09:39:23	\N
213	蛋类产品 553g 品牌B	01-037	2	1	盒	774.73	f	2025-02-07 09:47:41.516356	2025-03-01 13:36:56.388526	4	2025-02-07 09:39:23	2025-09-27 09:39:23
214	蛋类产品 639g 品牌C	01-038	1	1	包	921.13	f	2025-02-07 09:47:41.518205	2025-03-01 13:36:56.3911	4	2025-02-07 09:39:23	\N
215	水果蔬菜类 749g 品牌C	03-039	2	3	件	755.11	f	2025-02-07 09:47:41.520406	2025-03-01 13:36:56.393178	4	2025-02-07 09:39:23	2025-03-16 09:39:23
216	水果蔬菜类 258g 品牌B	03-040	2	3	件	267.11	f	2025-02-07 09:47:41.522621	2025-03-01 13:36:56.395203	4	2025-02-07 09:39:23	2025-09-17 09:39:23
217	蛋类产品 427g 品牌B	01-041	1	1	kg	674.44	f	2025-02-07 09:47:41.524655	2025-03-01 13:36:56.39774	4	2025-02-07 09:39:23	2025-06-06 09:39:23
218	水果蔬菜类 919g 品牌C	03-042	1	3	件	943.94	t	2025-02-07 09:47:41.526523	2025-03-01 13:36:56.400577	4	2025-02-07 09:39:23	2025-12-27 09:39:23
219	蛋类产品 290g 品牌A	01-043	2	1	l	821.36	f	2025-02-07 09:47:41.528383	2025-03-01 13:36:56.402969	4	2025-02-07 09:39:23	2026-01-29 09:39:23
220	饮料类 137g 品牌A	02-044	2	2	l	24.41	f	2025-02-07 09:47:41.530293	2025-03-01 13:36:56.404933	4	2025-02-07 09:39:23	2025-08-19 09:39:23
221	饮料类 856g 品牌C	02-045	1	2	kg	239.45	f	2025-02-07 09:47:41.532216	2025-03-01 13:36:56.409155	4	2025-02-07 09:39:23	2025-05-08 09:39:23
222	饮料类 578g 品牌B	02-046	2	2	瓶	774.19	t	2025-02-07 09:47:41.534062	2025-03-01 13:36:56.411611	4	2025-02-07 09:39:23	2025-05-17 09:39:23
224	蛋类产品 490g 品牌B	01-048	2	1	kg	478.82	f	2025-02-07 09:47:41.537808	2025-03-01 13:36:56.417355	4	2025-02-07 09:39:23	2025-07-19 09:39:23
225	饮料类 601g 品牌C	02-049	1	2	个	423.78	t	2025-02-07 09:47:41.53984	2025-03-01 13:36:56.419703	4	2025-02-07 09:39:23	2025-11-14 09:39:23
226	水果蔬菜类 760g 品牌B	03-050	2	3	包	580.76	t	2025-02-07 09:47:41.541737	2025-03-01 13:36:56.422109	4	2025-02-07 09:39:23	2025-10-28 09:39:23
227	水果蔬菜类 220g 品牌A	03-051	3	3	件	134.68	t	2025-02-07 09:47:41.543596	2025-03-01 13:36:56.424594	4	2025-02-07 09:39:23	2025-04-30 09:39:23
228	饮料类 516g 品牌C	02-052	1	2	件	267.29	t	2025-02-07 09:47:41.545603	2025-03-01 13:36:56.426541	4	2025-02-07 09:39:23	\N
229	蛋类产品 523g 品牌C	01-053	3	1	个	341.89	f	2025-02-07 09:47:41.547616	2025-03-01 13:36:56.428122	4	2025-02-07 09:39:23	\N
230	饮料类 917g 品牌B	02-054	3	2	包	828.56	t	2025-02-07 09:47:41.549762	2025-03-01 13:36:56.430106	4	2025-02-07 09:39:23	2025-09-19 09:39:23
231	蛋类产品 602g 品牌B	01-055	2	1	l	12.53	t	2025-02-07 09:47:41.551604	2025-03-01 13:36:56.432481	4	2025-02-07 09:39:23	2025-11-30 09:39:23
232	蛋类产品 457g 品牌B	01-056	1	1	ml	83.97	f	2025-02-07 09:47:41.553516	2025-03-01 13:36:56.434659	4	2025-02-07 09:39:23	2025-04-20 09:39:23
234	蛋类产品 264g 品牌A	01-058	2	1	g	124.55	t	2025-02-07 09:47:41.557716	2025-03-01 13:36:56.438471	4	2025-02-07 09:39:23	2025-03-23 09:39:23
235	饮料类 122g 品牌B	02-059	3	2	盒	320.48	t	2025-02-07 09:47:41.559625	2025-03-01 13:36:56.440336	4	2025-02-07 09:39:23	\N
236	水果蔬菜类 229g 品牌A	03-060	3	3	盒	346.04	f	2025-02-07 09:47:41.561649	2025-03-01 13:36:56.442982	4	2025-02-07 09:39:23	2025-11-17 09:39:23
237	蛋类产品 432g 品牌B	01-061	1	1	盒	727.60	t	2025-02-07 09:47:41.563639	2025-03-01 13:36:56.445253	4	2025-02-07 09:39:23	2025-07-08 09:39:23
238	饮料类 681g 品牌C	02-062	1	2	ml	293.15	t	2025-02-07 09:47:41.565493	2025-03-01 13:36:56.448193	4	2025-02-07 09:39:23	2025-11-24 09:39:23
239	饮料类 782g 品牌B	02-063	3	2	kg	542.32	t	2025-02-07 09:47:41.567318	2025-03-01 13:36:56.450884	4	2025-02-07 09:39:23	\N
240	蛋类产品 818g 品牌B	01-064	3	1	盒	141.77	f	2025-02-07 09:47:41.569275	2025-03-01 13:36:56.45381	4	2025-02-07 09:39:23	2025-12-08 09:39:23
241	水果蔬菜类 760g 品牌C	03-065	1	3	件	140.26	t	2025-02-07 09:47:41.571247	2025-03-01 13:36:56.456967	4	2025-02-07 09:39:23	2025-07-21 09:39:23
242	饮料类 838g 品牌C	02-066	2	2	ml	368.36	f	2025-02-07 09:47:41.573137	2025-03-01 13:36:56.459519	4	2025-02-07 09:39:23	\N
178	蛋类产品 918g 品牌B	01-002	3	1	kg	784.60	t	2025-02-07 09:47:41.44269	2025-03-01 13:36:56.289875	4	2025-02-07 09:39:23	\N
243	蛋类产品 884g 品牌C	01-067	3	1	l	134.86	f	2025-02-07 09:47:41.574979	2025-03-01 13:36:56.462103	4	2025-02-07 09:39:23	2025-09-19 09:39:23
247	蛋类产品 769g 品牌A	01-071	3	1	箱	589.03	f	2025-02-07 09:47:41.583294	2025-03-01 13:36:56.47103	4	2025-02-07 09:39:23	2025-08-25 09:39:23
251	蛋类产品 875g 品牌B	01-075	2	1	ml	269.31	f	2025-02-07 09:47:41.591132	2025-03-01 13:36:56.480109	4	2025-02-07 09:39:23	2025-05-15 09:39:23
255	饮料类 809g 品牌A	02-079	2	2	盒	177.93	f	2025-02-07 09:47:41.599511	2025-03-01 13:36:56.491467	4	2025-02-07 09:39:23	2025-05-12 09:39:23
259	水果蔬菜类 195g 品牌B	03-083	3	3	瓶	402.20	f	2025-02-07 09:47:41.607921	2025-03-01 13:36:56.501099	4	2025-02-07 09:39:23	2025-09-02 09:39:23
263	蛋类产品 643g 品牌B	01-087	3	1	kg	859.97	t	2025-02-07 09:47:41.616016	2025-03-01 13:36:56.522436	4	2025-02-07 09:39:23	2026-02-04 09:39:23
267	饮料类 725g 品牌B	02-091	3	2	包	665.68	f	2025-02-07 09:47:41.623924	2025-03-01 13:36:56.531761	4	2025-02-07 09:39:23	2025-04-27 09:39:23
271	水果蔬菜类 743g 品牌A	03-095	3	3	g	289.58	f	2025-02-07 09:47:41.631958	2025-03-01 13:36:56.540067	4	2025-02-07 09:39:23	\N
275	水果蔬菜类 898g 品牌C	03-099	2	3	ml	987.22	f	2025-02-07 09:47:41.639856	2025-03-01 13:36:56.549419	4	2025-02-07 09:39:23	2025-04-05 09:39:23
244	水果蔬菜类 377g 品牌B	03-068	2	3	瓶	691.33	f	2025-02-07 09:47:41.57734	2025-03-01 13:36:56.464774	4	2025-02-07 09:39:23	2026-01-20 09:39:23
248	水果蔬菜类 500g 品牌A	03-072	3	3	盒	977.46	f	2025-02-07 09:47:41.585174	2025-03-01 13:36:56.47299	4	2025-02-07 09:39:23	2026-01-09 09:39:23
252	蛋类产品 299g 品牌C	01-076	3	1	包	60.90	f	2025-02-07 09:47:41.593163	2025-03-01 13:36:56.483399	4	2025-02-07 09:39:23	2025-05-21 09:39:23
256	蛋类产品 497g 品牌A	01-080	2	1	件	118.16	t	2025-02-07 09:47:41.601605	2025-03-01 13:36:56.493904	4	2025-02-07 09:39:23	2025-06-03 09:39:23
260	饮料类 341g 品牌C	02-084	1	2	箱	136.09	t	2025-02-07 09:47:41.609986	2025-03-01 13:36:56.503556	4	2025-02-07 09:39:23	2025-09-09 09:39:23
264	水果蔬菜类 185g 品牌C	03-088	1	3	ml	465.14	f	2025-02-07 09:47:41.61804	2025-03-01 13:36:56.524866	4	2025-02-07 09:39:23	2025-03-27 09:39:23
268	蛋类产品 903g 品牌C	01-092	1	1	ml	381.89	t	2025-02-07 09:47:41.625922	2025-03-01 13:36:56.533774	4	2025-02-07 09:39:23	2025-03-25 09:39:23
272	水果蔬菜类 821g 品牌A	03-096	1	3	包	712.94	f	2025-02-07 09:47:41.633944	2025-03-01 13:36:56.542314	4	2025-02-07 09:39:23	\N
276	饮料类 506g 品牌A	02-100	3	2	ml	517.67	f	2025-02-07 09:47:41.641831	2025-03-01 13:36:56.551882	4	2025-02-07 09:39:23	\N
245	水果蔬菜类 764g 品牌B	03-069	1	3	瓶	394.57	t	2025-02-07 09:47:41.579331	2025-03-01 13:36:56.466951	4	2025-02-07 09:39:23	2025-03-29 09:39:23
249	水果蔬菜类 225g 品牌A	03-073	2	3	个	826.37	f	2025-02-07 09:47:41.587159	2025-03-01 13:36:56.47522	4	2025-02-07 09:39:23	2025-09-15 09:39:23
253	饮料类 545g 品牌B	02-077	1	2	ml	137.00	t	2025-02-07 09:47:41.595231	2025-03-01 13:36:56.486004	4	2025-02-07 09:39:23	2025-09-17 09:39:23
257	水果蔬菜类 167g 品牌B	03-081	1	3	盒	787.19	t	2025-02-07 09:47:41.603576	2025-03-01 13:36:56.495911	4	2025-02-07 09:39:23	\N
261	饮料类 711g 品牌C	02-085	2	2	盒	55.05	t	2025-02-07 09:47:41.612003	2025-03-01 13:36:56.505788	4	2025-02-07 09:39:23	2025-09-02 09:39:23
265	饮料类 112g 品牌A	02-089	3	2	箱	772.29	t	2025-02-07 09:47:41.619941	2025-03-01 13:36:56.526898	4	2025-02-07 09:39:23	\N
269	水果蔬菜类 855g 品牌A	03-093	2	3	ml	641.78	f	2025-02-07 09:47:41.627945	2025-03-01 13:36:56.535789	4	2025-02-07 09:39:23	\N
273	水果蔬菜类 300g 品牌A	03-097	1	3	l	893.81	t	2025-02-07 09:47:41.635909	2025-03-01 13:36:56.544438	4	2025-02-07 09:39:23	2025-05-04 09:39:23
246	蛋类产品 336g 品牌A	01-070	1	1	kg	343.85	f	2025-02-07 09:47:41.581274	2025-03-01 13:36:56.469116	4	2025-02-07 09:39:23	2025-08-10 09:39:23
250	水果蔬菜类 359g 品牌B	03-074	3	3	盒	822.53	t	2025-02-07 09:47:41.589158	2025-03-01 13:36:56.477512	4	2025-02-07 09:39:23	2025-10-11 09:39:23
254	水果蔬菜类 614g 品牌B	03-078	3	3	瓶	87.45	f	2025-02-07 09:47:41.59731	2025-03-01 13:36:56.488521	4	2025-02-07 09:39:23	2025-12-27 09:39:23
258	蛋类产品 347g 品牌C	01-082	1	1	ml	956.92	f	2025-02-07 09:47:41.605891	2025-03-01 13:36:56.49823	4	2025-02-07 09:39:23	2026-01-08 09:39:23
262	饮料类 176g 品牌C	02-086	3	2	l	556.10	t	2025-02-07 09:47:41.614014	2025-03-01 13:36:56.519941	4	2025-02-07 09:39:23	2025-04-29 09:39:23
266	蛋类产品 424g 品牌C	01-090	1	1	ml	320.07	t	2025-02-07 09:47:41.622014	2025-03-01 13:36:56.529339	4	2025-02-07 09:39:23	2025-08-08 09:39:23
270	水果蔬菜类 138g 品牌C	03-094	1	3	g	496.32	t	2025-02-07 09:47:41.629969	2025-03-01 13:36:56.5381	4	2025-02-07 09:39:23	2026-01-23 09:39:23
274	水果蔬菜类 126g 品牌A	03-098	1	3	ml	710.37	f	2025-02-07 09:47:41.637872	2025-03-01 13:36:56.546782	4	2025-02-07 09:39:23	2025-05-03 09:39:23
\.


--
-- Data for Name: ships; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ships (id, name, company_id, ship_type, capacity, status, created_at, updated_at) FROM stdin;
1	阿里号	1	大游轮	5000	t	2025-02-06 06:25:23.825711	2025-02-06 06:25:23.825718
2	犀利号	1	客轮	3000	t	2025-02-09 09:28:33.941928	2025-02-09 09:28:33.941932
\.


--
-- Data for Name: supplier_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_categories (supplier_id, category_id, created_at) FROM stdin;
3	2	2025-02-11 11:36:01.689198
3	3	2025-02-11 11:36:01.689198
1	1	2025-02-11 11:38:05.833222
1	2	2025-02-11 11:38:05.833222
2	1	2025-02-11 11:50:23.24095
4	1	2025-02-14 10:07:28.252192
4	3	2025-02-14 10:07:28.252192
4	4	2025-02-14 10:07:28.252192
\.


--
-- Data for Name: supplier_product_pricing; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.supplier_product_pricing (id, supplier_id, product_id, price, effective_from, effective_to, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.suppliers (id, name, country_id, contact, email, phone, status, created_at, updated_at) FROM stdin;
1	阿里	3	阿里	123@gmail.com	123	t	2025-02-06 06:34:12.808231	2025-02-06 11:05:34.072821
2	测试供应商1	1	联系人1	supplier1@test.com	1234567890	t	\N	\N
3	测试供应商2	1	联系人2	supplier2@test.com	1234567891	t	\N	\N
4	松武	2	123	123@gmail.com	123	t	2025-02-14 01:07:28.230787	2025-02-14 01:07:28.230794
\.


--
-- Data for Name: upload_order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.upload_order_items (id, order_id, product_code, quantity, unit, unit_price, description, created_at, updated_at) FROM stdin;
1	1		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:29:01.707995	2025-02-09 09:29:01.707996
2	2		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:29:01.71205	2025-02-09 09:29:01.712051
3	3		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:29:01.712664	2025-02-09 09:29:01.712665
4	4	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:29:01.713318	2025-02-09 09:29:01.713319
5	5	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:29:01.71474	2025-02-09 09:29:01.71474
6	5	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:29:01.714741	2025-02-09 09:29:01.714742
7	5	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:29:01.714743	2025-02-09 09:29:01.714743
8	5	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:29:01.714744	2025-02-09 09:29:01.714745
9	6	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:29:01.717077	2025-02-09 09:29:01.717078
10	7	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:29:01.717645	2025-02-09 09:29:01.717646
11	8	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:29:01.718314	2025-02-09 09:29:01.718315
12	8	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:29:01.718316	2025-02-09 09:29:01.718316
13	8	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:29:01.718317	2025-02-09 09:29:01.718318
14	8	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:29:01.718318	2025-02-09 09:29:01.718319
15	8	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:29:01.71832	2025-02-09 09:29:01.71832
16	8	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:29:01.718321	2025-02-09 09:29:01.718321
17	8	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:29:01.718322	2025-02-09 09:29:01.718323
18	8	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:29:01.718324	2025-02-09 09:29:01.718324
19	8	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:29:01.718325	2025-02-09 09:29:01.718326
20	9	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:29:01.719241	2025-02-09 09:29:01.719242
21	10	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:29:01.720346	2025-02-09 09:29:01.720346
22	10	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:29:01.720347	2025-02-09 09:29:01.720348
23	10	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:29:01.720349	2025-02-09 09:29:01.720349
24	11		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:31:54.451815	2025-02-09 09:31:54.451817
25	12		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:31:54.454526	2025-02-09 09:31:54.454528
26	13		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:31:54.455758	2025-02-09 09:31:54.45576
27	14	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:31:54.456587	2025-02-09 09:31:54.456588
28	15	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:31:54.457667	2025-02-09 09:31:54.457668
29	15	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:31:54.457669	2025-02-09 09:31:54.45767
30	15	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:31:54.457671	2025-02-09 09:31:54.457671
31	15	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:31:54.457672	2025-02-09 09:31:54.457673
32	16	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:31:54.459276	2025-02-09 09:31:54.459277
33	17	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:31:54.459852	2025-02-09 09:31:54.459852
34	18	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:31:54.460593	2025-02-09 09:31:54.460594
35	18	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:31:54.460595	2025-02-09 09:31:54.460595
36	18	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:31:54.460596	2025-02-09 09:31:54.460597
37	18	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:31:54.460597	2025-02-09 09:31:54.460598
38	18	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:31:54.460599	2025-02-09 09:31:54.460599
39	18	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:31:54.4606	2025-02-09 09:31:54.460601
40	18	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:31:54.460601	2025-02-09 09:31:54.460602
41	18	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:31:54.460603	2025-02-09 09:31:54.460603
42	18	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:31:54.460604	2025-02-09 09:31:54.460604
43	19	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:31:54.462064	2025-02-09 09:31:54.462065
44	20	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:31:54.463322	2025-02-09 09:31:54.463323
45	20	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:31:54.463324	2025-02-09 09:31:54.463325
46	20	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:31:54.463325	2025-02-09 09:31:54.463326
47	21		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:32:03.088866	2025-02-09 09:32:03.088881
48	22		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:32:03.089833	2025-02-09 09:32:03.089834
49	23		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:32:03.090697	2025-02-09 09:32:03.090698
50	24	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:32:03.091841	2025-02-09 09:32:03.091843
51	25	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:32:03.092933	2025-02-09 09:32:03.092936
52	25	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:32:03.092937	2025-02-09 09:32:03.092938
53	25	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:32:03.092939	2025-02-09 09:32:03.09294
54	25	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:32:03.092941	2025-02-09 09:32:03.092942
55	26	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:32:03.093974	2025-02-09 09:32:03.093975
56	27	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:32:03.094537	2025-02-09 09:32:03.094538
57	28	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:32:03.095433	2025-02-09 09:32:03.095435
58	28	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:32:03.095436	2025-02-09 09:32:03.095437
59	28	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:32:03.095438	2025-02-09 09:32:03.095439
60	28	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:32:03.09544	2025-02-09 09:32:03.09544
61	28	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:32:03.095441	2025-02-09 09:32:03.095442
62	28	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:32:03.095443	2025-02-09 09:32:03.095444
63	28	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:32:03.095445	2025-02-09 09:32:03.095446
64	28	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:32:03.095447	2025-02-09 09:32:03.095448
65	28	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:32:03.095448	2025-02-09 09:32:03.095449
66	29	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:32:03.097173	2025-02-09 09:32:03.097174
67	30	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:32:03.098017	2025-02-09 09:32:03.098018
68	30	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:32:03.09802	2025-02-09 09:32:03.09802
69	30	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:32:03.098021	2025-02-09 09:32:03.098022
70	31		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:32:49.634566	2025-02-09 09:32:49.634567
71	32		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:32:49.636251	2025-02-09 09:32:49.636252
72	33		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:32:49.637101	2025-02-09 09:32:49.637102
73	34	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:32:49.637859	2025-02-09 09:32:49.63786
74	35	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:32:49.638858	2025-02-09 09:32:49.638859
75	35	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:32:49.63886	2025-02-09 09:32:49.638861
76	35	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:32:49.638862	2025-02-09 09:32:49.638862
77	35	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:32:49.638863	2025-02-09 09:32:49.638864
78	36	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:32:49.640284	2025-02-09 09:32:49.640285
79	37	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:32:49.640816	2025-02-09 09:32:49.640817
80	38	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:32:49.641469	2025-02-09 09:32:49.64147
81	38	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:32:49.641471	2025-02-09 09:32:49.641471
82	38	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:32:49.641472	2025-02-09 09:32:49.641473
83	38	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:32:49.641473	2025-02-09 09:32:49.641474
84	38	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:32:49.641475	2025-02-09 09:32:49.641475
85	38	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:32:49.641476	2025-02-09 09:32:49.641476
86	38	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:32:49.641477	2025-02-09 09:32:49.641478
87	38	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:32:49.641478	2025-02-09 09:32:49.641479
88	38	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:32:49.64148	2025-02-09 09:32:49.64148
89	39	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:32:49.643341	2025-02-09 09:32:49.643341
90	40	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:32:49.644851	2025-02-09 09:32:49.644853
91	40	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:32:49.644854	2025-02-09 09:32:49.644854
92	40	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:32:49.644855	2025-02-09 09:32:49.644856
93	41		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:35:52.472789	2025-02-09 09:35:52.47279
94	42		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:35:52.474648	2025-02-09 09:35:52.47465
95	43		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:35:52.475364	2025-02-09 09:35:52.475365
96	44	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:35:52.476207	2025-02-09 09:35:52.476208
97	45	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:35:52.477215	2025-02-09 09:35:52.477216
98	45	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:35:52.477217	2025-02-09 09:35:52.477218
99	45	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:35:52.477219	2025-02-09 09:35:52.47722
100	45	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:35:52.47722	2025-02-09 09:35:52.477221
101	46	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:35:52.478401	2025-02-09 09:35:52.478402
102	47	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:35:52.478894	2025-02-09 09:35:52.478895
103	48	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:35:52.479761	2025-02-09 09:35:52.479762
104	48	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:35:52.479763	2025-02-09 09:35:52.479763
105	48	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:35:52.479764	2025-02-09 09:35:52.479765
106	48	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:35:52.479766	2025-02-09 09:35:52.479766
107	48	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:35:52.479767	2025-02-09 09:35:52.479768
108	48	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:35:52.479768	2025-02-09 09:35:52.479769
109	48	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:35:52.47977	2025-02-09 09:35:52.47977
110	48	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:35:52.479771	2025-02-09 09:35:52.479772
111	48	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:35:52.479773	2025-02-09 09:35:52.479773
112	49	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:35:52.480882	2025-02-09 09:35:52.480883
113	50	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:35:52.482038	2025-02-09 09:35:52.482039
114	50	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:35:52.48204	2025-02-09 09:35:52.482041
115	50	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:35:52.482042	2025-02-09 09:35:52.482042
116	51		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:38:25.410399	2025-02-09 09:38:25.4104
117	52		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:38:25.412226	2025-02-09 09:38:25.412227
118	53		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:38:25.412889	2025-02-09 09:38:25.41289
119	54	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:38:25.414329	2025-02-09 09:38:25.41433
120	55	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:38:25.41521	2025-02-09 09:38:25.415211
121	55	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:38:25.415212	2025-02-09 09:38:25.415213
122	55	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:38:25.415214	2025-02-09 09:38:25.415215
123	55	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:38:25.415215	2025-02-09 09:38:25.415216
124	56	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:38:25.416464	2025-02-09 09:38:25.416465
125	57	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:38:25.417018	2025-02-09 09:38:25.417019
126	58	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:38:25.417688	2025-02-09 09:38:25.417689
127	58	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:38:25.41769	2025-02-09 09:38:25.417691
128	58	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:38:25.417692	2025-02-09 09:38:25.417692
129	58	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:38:25.417693	2025-02-09 09:38:25.417694
130	58	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:38:25.417694	2025-02-09 09:38:25.417695
131	58	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:38:25.417696	2025-02-09 09:38:25.417697
132	58	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:38:25.417697	2025-02-09 09:38:25.417698
133	58	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:38:25.417699	2025-02-09 09:38:25.4177
134	58	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:38:25.4177	2025-02-09 09:38:25.417701
135	59	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:38:25.418606	2025-02-09 09:38:25.418607
136	60	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:38:25.419335	2025-02-09 09:38:25.419337
137	60	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:38:25.419338	2025-02-09 09:38:25.419339
138	60	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:38:25.419339	2025-02-09 09:38:25.41934
139	61		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 09:45:12.528033	2025-02-09 09:45:12.528034
140	62		1000.00	PC	10500.00	PC CAMERA	2025-02-09 09:45:12.529523	2025-02-09 09:45:12.529524
141	63		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 09:45:12.530366	2025-02-09 09:45:12.530367
142	64	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 09:45:12.530967	2025-02-09 09:45:12.530968
143	65	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 09:45:12.53186	2025-02-09 09:45:12.531861
144	65	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 09:45:12.531861	2025-02-09 09:45:12.531862
145	65	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 09:45:12.531863	2025-02-09 09:45:12.531864
146	65	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 09:45:12.531864	2025-02-09 09:45:12.531865
147	66	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 09:45:12.533152	2025-02-09 09:45:12.533153
148	67	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 09:45:12.533603	2025-02-09 09:45:12.533604
149	68	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 09:45:12.534332	2025-02-09 09:45:12.534334
150	68	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 09:45:12.534335	2025-02-09 09:45:12.534335
151	68	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 09:45:12.534336	2025-02-09 09:45:12.534337
152	68	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 09:45:12.534337	2025-02-09 09:45:12.534338
153	68	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 09:45:12.534338	2025-02-09 09:45:12.534339
154	68	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 09:45:12.53434	2025-02-09 09:45:12.53434
155	68	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 09:45:12.534341	2025-02-09 09:45:12.534341
156	68	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 09:45:12.534342	2025-02-09 09:45:12.534343
157	68	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 09:45:12.534343	2025-02-09 09:45:12.534344
158	69	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 09:45:12.535651	2025-02-09 09:45:12.535652
159	70	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 09:45:12.536757	2025-02-09 09:45:12.536758
160	70	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 09:45:12.536758	2025-02-09 09:45:12.536759
161	70	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 09:45:12.53676	2025-02-09 09:45:12.53676
162	71		1000.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 13:26:31.97867	2025-02-09 13:26:31.978671
163	72		1000.00	PC	10500.00	PC CAMERA	2025-02-09 13:26:31.980674	2025-02-09 13:26:31.980675
164	73		1000.00	EA	1800.00	MOUSE PAD	2025-02-09 13:26:31.981275	2025-02-09 13:26:31.981276
165	74	99PRD012070	1000.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 13:26:31.981844	2025-02-09 13:26:31.981845
166	75	99PRD010725	1000.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 13:26:31.982699	2025-02-09 13:26:31.9827
167	75	99PRD011023	2000.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 13:26:31.982701	2025-02-09 13:26:31.982702
168	75	99PRD011027	3000.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 13:26:31.982702	2025-02-09 13:26:31.982703
169	75	99PRD011031	4000.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 13:26:31.982704	2025-02-09 13:26:31.982704
170	76	99PRD010383	1000.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 13:26:31.983828	2025-02-09 13:26:31.983828
171	77	99PRD75912	1000.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 13:26:31.984306	2025-02-09 13:26:31.984307
172	78	99PRD010692	1000.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 13:26:31.985081	2025-02-09 13:26:31.985082
173	78	99PRD010693	2000.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 13:26:31.985082	2025-02-09 13:26:31.985083
174	78	99PRD010694	3000.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 13:26:31.985084	2025-02-09 13:26:31.985084
175	78	99PRD010748	4000.00	KG	145.00	CARROT JUMBO	2025-02-09 13:26:31.985085	2025-02-09 13:26:31.985086
176	78	99PRD011389	5000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 13:26:31.985086	2025-02-09 13:26:31.985087
177	78	99PRD011390	6000.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 13:26:31.985088	2025-02-09 13:26:31.985088
178	78	99PRD011458	7000.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 13:26:31.985089	2025-02-09 13:26:31.985089
179	78	99PRD012068	8000.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 13:26:31.98509	2025-02-09 13:26:31.985091
180	78	99PRD24469	9000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 13:26:31.985091	2025-02-09 13:26:31.985092
181	79	99PRD011754	1000.00	CA	11975.00	RICE JASMINE	2025-02-09 13:26:31.986196	2025-02-09 13:26:31.986196
182	80	99PRD010787	1000.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 13:26:31.987447	2025-02-09 13:26:31.987448
183	80	99PRD010800	2000.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 13:26:31.987448	2025-02-09 13:26:31.987449
184	80	99PRD75951	3000.00	KG	1786.00	BEAN FRENCH	2025-02-09 13:26:31.98745	2025-02-09 13:26:31.987451
185	81		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 14:25:12.687171	2025-02-09 14:25:12.687172
186	82		1.00	PC	10500.00	PC CAMERA	2025-02-09 14:25:12.690691	2025-02-09 14:25:12.690692
187	83		1.00	EA	1800.00	MOUSE PAD	2025-02-09 14:25:12.691844	2025-02-09 14:25:12.691845
188	84	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 14:25:12.69341	2025-02-09 14:25:12.693411
189	85	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 14:25:12.695065	2025-02-09 14:25:12.695066
190	85	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 14:25:12.695067	2025-02-09 14:25:12.695068
191	85	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 14:25:12.695069	2025-02-09 14:25:12.695069
192	85	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 14:25:12.69507	2025-02-09 14:25:12.695071
193	86	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 14:25:12.696648	2025-02-09 14:25:12.696649
194	87	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 14:25:12.697581	2025-02-09 14:25:12.697582
195	88	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 14:25:12.6985	2025-02-09 14:25:12.698501
196	88	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 14:25:12.698502	2025-02-09 14:25:12.698503
197	88	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 14:25:12.698503	2025-02-09 14:25:12.698504
198	88	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-09 14:25:12.698505	2025-02-09 14:25:12.698505
199	88	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 14:25:12.698506	2025-02-09 14:25:12.698507
200	88	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 14:25:12.698507	2025-02-09 14:25:12.698508
201	88	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 14:25:12.698509	2025-02-09 14:25:12.698509
202	88	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 14:25:12.69851	2025-02-09 14:25:12.698511
203	88	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 14:25:12.698511	2025-02-09 14:25:12.698512
204	89	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-09 14:25:12.700376	2025-02-09 14:25:12.700376
205	90	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 14:25:12.700827	2025-02-09 14:25:12.700828
206	90	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 14:25:12.700829	2025-02-09 14:25:12.70083
207	90	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-09 14:25:12.70083	2025-02-09 14:25:12.700831
208	91		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 14:35:48.173573	2025-02-09 14:35:48.173574
209	92		1.00	PC	10500.00	PC CAMERA	2025-02-09 14:35:48.175301	2025-02-09 14:35:48.175303
210	93		1.00	EA	1800.00	MOUSE PAD	2025-02-09 14:35:48.175894	2025-02-09 14:35:48.175895
211	94	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 14:35:48.176561	2025-02-09 14:35:48.176562
212	95	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 14:35:48.177677	2025-02-09 14:35:48.177678
213	95	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 14:35:48.177679	2025-02-09 14:35:48.17768
214	95	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 14:35:48.177681	2025-02-09 14:35:48.177682
215	95	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 14:35:48.177683	2025-02-09 14:35:48.177683
216	96	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 14:35:48.179272	2025-02-09 14:35:48.179273
217	97	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 14:35:48.179869	2025-02-09 14:35:48.179871
218	98	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 14:35:48.181754	2025-02-09 14:35:48.181755
219	98	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 14:35:48.181756	2025-02-09 14:35:48.181757
220	98	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 14:35:48.181758	2025-02-09 14:35:48.181759
221	98	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-09 14:35:48.18176	2025-02-09 14:35:48.18176
222	98	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 14:35:48.181761	2025-02-09 14:35:48.181762
223	98	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 14:35:48.181762	2025-02-09 14:35:48.181763
224	98	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 14:35:48.181764	2025-02-09 14:35:48.181764
225	98	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 14:35:48.181765	2025-02-09 14:35:48.181766
226	98	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 14:35:48.181767	2025-02-09 14:35:48.181767
227	99	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-09 14:35:48.183024	2025-02-09 14:35:48.183025
228	100	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 14:35:48.183414	2025-02-09 14:35:48.183415
229	100	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 14:35:48.183416	2025-02-09 14:35:48.183417
230	100	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-09 14:35:48.183418	2025-02-09 14:35:48.183418
231	101		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-09 14:43:35.041157	2025-02-09 14:43:35.041158
232	102		1.00	PC	10500.00	PC CAMERA	2025-02-09 14:43:35.045148	2025-02-09 14:43:35.045149
233	103		1.00	EA	1800.00	MOUSE PAD	2025-02-09 14:43:35.046307	2025-02-09 14:43:35.046309
234	104	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-09 14:43:35.047386	2025-02-09 14:43:35.047386
235	105	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-09 14:43:35.049083	2025-02-09 14:43:35.049085
236	105	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-09 14:43:35.049086	2025-02-09 14:43:35.049086
237	105	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-09 14:43:35.049087	2025-02-09 14:43:35.049088
238	105	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-09 14:43:35.049089	2025-02-09 14:43:35.049089
239	106	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-09 14:43:35.053053	2025-02-09 14:43:35.053054
240	107	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-09 14:43:35.053962	2025-02-09 14:43:35.053963
241	108	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-09 14:43:35.055028	2025-02-09 14:43:35.05503
242	108	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-09 14:43:35.055031	2025-02-09 14:43:35.055032
243	108	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-09 14:43:35.055033	2025-02-09 14:43:35.055033
244	108	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-09 14:43:35.055034	2025-02-09 14:43:35.055035
245	108	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-09 14:43:35.055036	2025-02-09 14:43:35.055037
246	108	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-09 14:43:35.055038	2025-02-09 14:43:35.055038
247	108	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-09 14:43:35.055039	2025-02-09 14:43:35.05504
248	108	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-09 14:43:35.055041	2025-02-09 14:43:35.055042
249	108	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-09 14:43:35.055043	2025-02-09 14:43:35.055044
250	109	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-09 14:43:35.05643	2025-02-09 14:43:35.056431
251	110	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-09 14:43:35.056743	2025-02-09 14:43:35.056744
252	110	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-09 14:43:35.056745	2025-02-09 14:43:35.056745
253	110	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-09 14:43:35.056746	2025-02-09 14:43:35.056747
254	111		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 05:39:42.682952	2025-02-10 05:39:42.682953
255	112		1.00	PC	10500.00	PC CAMERA	2025-02-10 05:39:42.684999	2025-02-10 05:39:42.685
256	113		1.00	EA	1800.00	MOUSE PAD	2025-02-10 05:39:42.685637	2025-02-10 05:39:42.685638
257	114	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 05:39:42.68619	2025-02-10 05:39:42.686191
258	115	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 05:39:42.687294	2025-02-10 05:39:42.687295
259	115	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 05:39:42.687296	2025-02-10 05:39:42.687297
260	115	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 05:39:42.687298	2025-02-10 05:39:42.687298
261	115	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 05:39:42.687299	2025-02-10 05:39:42.6873
262	116	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 05:39:42.688409	2025-02-10 05:39:42.68841
263	117	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 05:39:42.688911	2025-02-10 05:39:42.688912
264	118	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 05:39:42.689605	2025-02-10 05:39:42.689606
265	118	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 05:39:42.689607	2025-02-10 05:39:42.689607
266	118	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 05:39:42.689608	2025-02-10 05:39:42.689609
267	118	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 05:39:42.689609	2025-02-10 05:39:42.68961
268	118	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 05:39:42.689611	2025-02-10 05:39:42.689611
269	118	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 05:39:42.689612	2025-02-10 05:39:42.689613
270	118	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 05:39:42.689613	2025-02-10 05:39:42.689614
271	118	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 05:39:42.689614	2025-02-10 05:39:42.689615
272	118	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 05:39:42.689616	2025-02-10 05:39:42.689616
273	119	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 05:39:42.690746	2025-02-10 05:39:42.690747
274	120	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 05:39:42.691056	2025-02-10 05:39:42.691057
275	120	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 05:39:42.691058	2025-02-10 05:39:42.691059
276	120	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 05:39:42.691059	2025-02-10 05:39:42.69106
277	121		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 06:11:03.423145	2025-02-10 06:11:03.423146
278	122		1.00	PC	10500.00	PC CAMERA	2025-02-10 06:11:03.424688	2025-02-10 06:11:03.424689
279	123		1.00	EA	1800.00	MOUSE PAD	2025-02-10 06:11:03.425907	2025-02-10 06:11:03.425908
280	124	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 06:11:03.426519	2025-02-10 06:11:03.42652
281	125	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 06:11:03.427494	2025-02-10 06:11:03.427495
282	125	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 06:11:03.427496	2025-02-10 06:11:03.427496
283	125	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 06:11:03.427497	2025-02-10 06:11:03.427498
284	125	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 06:11:03.427499	2025-02-10 06:11:03.427499
285	126	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 06:11:03.429893	2025-02-10 06:11:03.429895
286	127	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 06:11:03.430402	2025-02-10 06:11:03.430403
287	128	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 06:11:03.431019	2025-02-10 06:11:03.43102
288	128	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 06:11:03.431021	2025-02-10 06:11:03.431022
289	128	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 06:11:03.431023	2025-02-10 06:11:03.431023
290	128	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 06:11:03.431024	2025-02-10 06:11:03.431025
291	128	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 06:11:03.431026	2025-02-10 06:11:03.431026
292	128	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 06:11:03.431027	2025-02-10 06:11:03.431028
293	128	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 06:11:03.431028	2025-02-10 06:11:03.431029
294	128	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 06:11:03.43103	2025-02-10 06:11:03.43103
295	128	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 06:11:03.431031	2025-02-10 06:11:03.431032
296	129	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 06:11:03.43222	2025-02-10 06:11:03.432221
297	130	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 06:11:03.432521	2025-02-10 06:11:03.432522
298	130	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 06:11:03.432523	2025-02-10 06:11:03.432523
299	130	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 06:11:03.432524	2025-02-10 06:11:03.432525
300	131		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 06:17:38.042177	2025-02-10 06:17:38.042179
301	132		1.00	PC	10500.00	PC CAMERA	2025-02-10 06:17:38.043709	2025-02-10 06:17:38.04371
302	133		1.00	EA	1800.00	MOUSE PAD	2025-02-10 06:17:38.044431	2025-02-10 06:17:38.044432
303	134	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 06:17:38.044958	2025-02-10 06:17:38.044959
304	135	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 06:17:38.046324	2025-02-10 06:17:38.046325
305	135	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 06:17:38.046326	2025-02-10 06:17:38.046327
306	135	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 06:17:38.046327	2025-02-10 06:17:38.046328
307	135	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 06:17:38.046329	2025-02-10 06:17:38.046329
308	136	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 06:17:38.047368	2025-02-10 06:17:38.047369
309	137	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 06:17:38.047853	2025-02-10 06:17:38.047854
310	138	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 06:17:38.048406	2025-02-10 06:17:38.048406
311	138	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 06:17:38.048407	2025-02-10 06:17:38.048408
312	138	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 06:17:38.048408	2025-02-10 06:17:38.048409
313	138	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 06:17:38.04841	2025-02-10 06:17:38.04841
314	138	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 06:17:38.048411	2025-02-10 06:17:38.048412
315	138	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 06:17:38.048412	2025-02-10 06:17:38.048413
316	138	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 06:17:38.048414	2025-02-10 06:17:38.048414
317	138	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 06:17:38.048415	2025-02-10 06:17:38.048415
318	138	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 06:17:38.048416	2025-02-10 06:17:38.048417
319	139	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 06:17:38.049695	2025-02-10 06:17:38.049696
320	140	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 06:17:38.049988	2025-02-10 06:17:38.049989
321	140	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 06:17:38.049989	2025-02-10 06:17:38.04999
322	140	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 06:17:38.049991	2025-02-10 06:17:38.049991
323	141		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 06:23:01.455566	2025-02-10 06:23:01.455567
324	142		1.00	PC	10500.00	PC CAMERA	2025-02-10 06:23:01.457458	2025-02-10 06:23:01.457459
325	143		1.00	EA	1800.00	MOUSE PAD	2025-02-10 06:23:01.458188	2025-02-10 06:23:01.458189
326	144	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 06:23:01.458936	2025-02-10 06:23:01.458937
327	145	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 06:23:01.460117	2025-02-10 06:23:01.460118
328	145	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 06:23:01.460119	2025-02-10 06:23:01.46012
329	145	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 06:23:01.460121	2025-02-10 06:23:01.460122
330	145	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 06:23:01.460122	2025-02-10 06:23:01.460123
331	146	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 06:23:01.46175	2025-02-10 06:23:01.461751
332	147	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 06:23:01.462501	2025-02-10 06:23:01.462501
333	148	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 06:23:01.474552	2025-02-10 06:23:01.474553
334	148	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 06:23:01.474554	2025-02-10 06:23:01.474555
335	148	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 06:23:01.474555	2025-02-10 06:23:01.474556
336	148	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 06:23:01.474557	2025-02-10 06:23:01.474558
337	148	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 06:23:01.474558	2025-02-10 06:23:01.474559
338	148	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 06:23:01.47456	2025-02-10 06:23:01.47456
339	148	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 06:23:01.474561	2025-02-10 06:23:01.474562
340	148	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 06:23:01.474563	2025-02-10 06:23:01.474563
341	148	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 06:23:01.474564	2025-02-10 06:23:01.474565
342	149	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 06:23:01.476354	2025-02-10 06:23:01.476355
343	150	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 06:23:01.47682	2025-02-10 06:23:01.476821
344	150	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 06:23:01.476822	2025-02-10 06:23:01.476822
345	150	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 06:23:01.476823	2025-02-10 06:23:01.476824
346	151		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 06:27:24.419968	2025-02-10 06:27:24.419969
347	152		1.00	PC	10500.00	PC CAMERA	2025-02-10 06:27:24.420878	2025-02-10 06:27:24.420879
348	153		1.00	EA	1800.00	MOUSE PAD	2025-02-10 06:27:24.42188	2025-02-10 06:27:24.421881
349	154	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 06:27:24.423039	2025-02-10 06:27:24.423041
350	155	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 06:27:24.424444	2025-02-10 06:27:24.424446
351	155	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 06:27:24.424447	2025-02-10 06:27:24.424448
352	155	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 06:27:24.42445	2025-02-10 06:27:24.424451
353	155	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 06:27:24.424452	2025-02-10 06:27:24.424453
354	156	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 06:27:24.42614	2025-02-10 06:27:24.426142
355	157	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 06:27:24.426718	2025-02-10 06:27:24.426719
356	158	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 06:27:24.427821	2025-02-10 06:27:24.427822
357	158	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 06:27:24.427823	2025-02-10 06:27:24.427825
358	158	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 06:27:24.427825	2025-02-10 06:27:24.427826
359	158	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 06:27:24.427827	2025-02-10 06:27:24.427828
360	158	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 06:27:24.427829	2025-02-10 06:27:24.427829
361	158	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 06:27:24.42783	2025-02-10 06:27:24.427831
362	158	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 06:27:24.427832	2025-02-10 06:27:24.427832
363	158	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 06:27:24.427833	2025-02-10 06:27:24.427834
364	158	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 06:27:24.427835	2025-02-10 06:27:24.427836
365	159	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 06:27:24.429335	2025-02-10 06:27:24.429336
366	160	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 06:27:24.429706	2025-02-10 06:27:24.429707
367	160	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 06:27:24.429708	2025-02-10 06:27:24.429709
368	160	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 06:27:24.42971	2025-02-10 06:27:24.429711
369	161		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 06:33:55.912964	2025-02-10 06:33:55.912965
370	162		1.00	PC	10500.00	PC CAMERA	2025-02-10 06:33:55.913739	2025-02-10 06:33:55.913741
371	163		1.00	EA	1800.00	MOUSE PAD	2025-02-10 06:33:55.914428	2025-02-10 06:33:55.914429
372	164	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 06:33:55.915083	2025-02-10 06:33:55.915084
373	165	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 06:33:55.915954	2025-02-10 06:33:55.915955
374	165	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 06:33:55.915957	2025-02-10 06:33:55.915957
375	165	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 06:33:55.915958	2025-02-10 06:33:55.915959
376	165	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 06:33:55.91596	2025-02-10 06:33:55.915961
377	166	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 06:33:55.91711	2025-02-10 06:33:55.917111
378	167	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 06:33:55.917655	2025-02-10 06:33:55.917656
379	168	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 06:33:55.918401	2025-02-10 06:33:55.918402
380	168	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 06:33:55.918403	2025-02-10 06:33:55.918404
381	168	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 06:33:55.918405	2025-02-10 06:33:55.918406
382	168	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 06:33:55.918407	2025-02-10 06:33:55.918408
383	168	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 06:33:55.918409	2025-02-10 06:33:55.918409
384	168	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 06:33:55.91841	2025-02-10 06:33:55.918411
385	168	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 06:33:55.918412	2025-02-10 06:33:55.918413
386	168	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 06:33:55.918414	2025-02-10 06:33:55.918415
387	168	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 06:33:55.918415	2025-02-10 06:33:55.918416
388	169	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 06:33:55.919413	2025-02-10 06:33:55.919414
389	170	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 06:33:55.919733	2025-02-10 06:33:55.919734
390	170	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 06:33:55.919735	2025-02-10 06:33:55.919736
391	170	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 06:33:55.919737	2025-02-10 06:33:55.919738
392	171		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-10 13:52:13.124177	2025-02-10 13:52:13.124179
393	172		1.00	PC	10500.00	PC CAMERA	2025-02-10 13:52:13.126825	2025-02-10 13:52:13.126826
394	173		1.00	EA	1800.00	MOUSE PAD	2025-02-10 13:52:13.127415	2025-02-10 13:52:13.127416
395	174	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-10 13:52:13.12817	2025-02-10 13:52:13.128172
396	175	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-10 13:52:13.129789	2025-02-10 13:52:13.12979
397	175	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-10 13:52:13.129791	2025-02-10 13:52:13.129791
398	175	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-10 13:52:13.129792	2025-02-10 13:52:13.129793
399	175	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-10 13:52:13.129793	2025-02-10 13:52:13.129794
400	176	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-10 13:52:13.131441	2025-02-10 13:52:13.131442
401	177	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-10 13:52:13.131875	2025-02-10 13:52:13.131876
402	178	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-10 13:52:13.13246	2025-02-10 13:52:13.132461
403	178	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-10 13:52:13.132461	2025-02-10 13:52:13.132462
404	178	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-10 13:52:13.132463	2025-02-10 13:52:13.132463
405	178	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-10 13:52:13.132464	2025-02-10 13:52:13.132465
406	178	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-10 13:52:13.132465	2025-02-10 13:52:13.132466
407	178	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-10 13:52:13.132467	2025-02-10 13:52:13.132467
408	178	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-10 13:52:13.132468	2025-02-10 13:52:13.132468
409	178	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-10 13:52:13.132469	2025-02-10 13:52:13.13247
410	178	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-10 13:52:13.13247	2025-02-10 13:52:13.132471
411	179	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-10 13:52:13.135126	2025-02-10 13:52:13.135127
412	180	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-10 13:52:13.135757	2025-02-10 13:52:13.135759
413	180	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-10 13:52:13.135761	2025-02-10 13:52:13.135761
414	180	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-10 13:52:13.135762	2025-02-10 13:52:13.135763
415	181		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-14 01:09:35.852045	2025-02-14 01:09:35.85205
416	182		1.00	PC	10500.00	PC CAMERA	2025-02-14 01:09:35.876572	2025-02-14 01:09:35.876577
417	183		1.00	EA	1800.00	MOUSE PAD	2025-02-14 01:09:35.878414	2025-02-14 01:09:35.878417
418	184	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-14 01:09:35.880302	2025-02-14 01:09:35.880304
419	185	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-14 01:09:35.88248	2025-02-14 01:09:35.882481
420	185	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-14 01:09:35.882482	2025-02-14 01:09:35.882483
421	185	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-14 01:09:35.882483	2025-02-14 01:09:35.882484
422	185	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-14 01:09:35.882485	2025-02-14 01:09:35.882485
423	186	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-14 01:09:35.884792	2025-02-14 01:09:35.884794
424	187	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-14 01:09:35.886008	2025-02-14 01:09:35.886009
425	188	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-14 01:09:35.886867	2025-02-14 01:09:35.886868
426	188	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-14 01:09:35.886869	2025-02-14 01:09:35.886869
427	188	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-14 01:09:35.88687	2025-02-14 01:09:35.886871
428	188	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-14 01:09:35.886872	2025-02-14 01:09:35.886872
429	188	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-14 01:09:35.886873	2025-02-14 01:09:35.886874
430	188	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-14 01:09:35.886875	2025-02-14 01:09:35.886876
431	188	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-14 01:09:35.886876	2025-02-14 01:09:35.886877
432	188	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-14 01:09:35.886878	2025-02-14 01:09:35.886878
433	188	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-14 01:09:35.886879	2025-02-14 01:09:35.88688
434	189	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-14 01:09:35.888169	2025-02-14 01:09:35.88817
435	190	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-14 01:09:35.888634	2025-02-14 01:09:35.888635
436	190	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-14 01:09:35.888636	2025-02-14 01:09:35.888637
437	190	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-14 01:09:35.888638	2025-02-14 01:09:35.888638
438	191		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-27 10:37:12.801608	2025-02-27 10:37:12.80161
439	192		1.00	PC	10500.00	PC CAMERA	2025-02-27 10:37:12.808198	2025-02-27 10:37:12.808199
440	193		1.00	EA	1800.00	MOUSE PAD	2025-02-27 10:37:12.808965	2025-02-27 10:37:12.808966
441	194	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-27 10:37:12.809941	2025-02-27 10:37:12.809941
442	195	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-27 10:37:12.811476	2025-02-27 10:37:12.811477
443	195	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-27 10:37:12.811478	2025-02-27 10:37:12.811478
444	195	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-27 10:37:12.811479	2025-02-27 10:37:12.81148
445	195	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-27 10:37:12.811481	2025-02-27 10:37:12.811481
446	196	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-27 10:37:12.813333	2025-02-27 10:37:12.813334
447	197	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-27 10:37:12.81421	2025-02-27 10:37:12.814211
448	198	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-27 10:37:12.814917	2025-02-27 10:37:12.814918
449	198	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-27 10:37:12.814919	2025-02-27 10:37:12.81492
450	198	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-27 10:37:12.814921	2025-02-27 10:37:12.814921
451	198	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-27 10:37:12.814922	2025-02-27 10:37:12.814923
452	198	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-27 10:37:12.814923	2025-02-27 10:37:12.814924
453	198	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-27 10:37:12.814925	2025-02-27 10:37:12.814925
454	198	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-27 10:37:12.814926	2025-02-27 10:37:12.814927
455	198	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-27 10:37:12.814927	2025-02-27 10:37:12.814928
456	198	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-27 10:37:12.814929	2025-02-27 10:37:12.814929
457	199	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-27 10:37:12.816077	2025-02-27 10:37:12.816078
458	200	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-27 10:37:12.816377	2025-02-27 10:37:12.816378
459	200	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-27 10:37:12.816379	2025-02-27 10:37:12.816379
460	200	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-27 10:37:12.81638	2025-02-27 10:37:12.816381
461	201		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-27 10:50:25.70422	2025-02-27 10:50:25.704221
462	202		1.00	PC	10500.00	PC CAMERA	2025-02-27 10:50:25.708192	2025-02-27 10:50:25.708193
463	203		1.00	EA	1800.00	MOUSE PAD	2025-02-27 10:50:25.709409	2025-02-27 10:50:25.70941
464	204	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-27 10:50:25.710033	2025-02-27 10:50:25.710034
465	205	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-27 10:50:25.723312	2025-02-27 10:50:25.723315
466	205	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-27 10:50:25.723316	2025-02-27 10:50:25.723317
467	205	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-27 10:50:25.723317	2025-02-27 10:50:25.723318
468	205	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-27 10:50:25.723319	2025-02-27 10:50:25.723319
469	206	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-27 10:50:25.732014	2025-02-27 10:50:25.732015
470	207	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-27 10:50:25.745615	2025-02-27 10:50:25.745628
471	208	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-27 10:50:25.751412	2025-02-27 10:50:25.751419
472	208	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-27 10:50:25.751422	2025-02-27 10:50:25.751424
473	208	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-27 10:50:25.751437	2025-02-27 10:50:25.75148
474	208	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-27 10:50:25.751483	2025-02-27 10:50:25.751485
475	208	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-27 10:50:25.751487	2025-02-27 10:50:25.751489
476	208	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-27 10:50:25.75149	2025-02-27 10:50:25.751492
477	208	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-27 10:50:25.751494	2025-02-27 10:50:25.751496
478	208	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-27 10:50:25.751497	2025-02-27 10:50:25.751499
479	208	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-27 10:50:25.751501	2025-02-27 10:50:25.751502
480	209	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-27 10:50:25.761819	2025-02-27 10:50:25.76182
481	210	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-27 10:50:25.762302	2025-02-27 10:50:25.762304
482	210	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-27 10:50:25.762305	2025-02-27 10:50:25.762306
483	210	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-27 10:50:25.762307	2025-02-27 10:50:25.762307
484	211		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-27 10:59:09.736972	2025-02-27 10:59:09.736973
485	212		1.00	PC	10500.00	PC CAMERA	2025-02-27 10:59:09.738912	2025-02-27 10:59:09.738913
486	213		1.00	EA	1800.00	MOUSE PAD	2025-02-27 10:59:09.739706	2025-02-27 10:59:09.739707
487	214	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-27 10:59:09.740662	2025-02-27 10:59:09.740663
488	215	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-27 10:59:09.742101	2025-02-27 10:59:09.742102
489	215	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-27 10:59:09.742103	2025-02-27 10:59:09.742104
490	215	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-27 10:59:09.742105	2025-02-27 10:59:09.742105
491	215	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-27 10:59:09.742106	2025-02-27 10:59:09.742107
492	216	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-27 10:59:09.743547	2025-02-27 10:59:09.743548
493	217	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-27 10:59:09.744196	2025-02-27 10:59:09.744197
494	218	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-27 10:59:09.744868	2025-02-27 10:59:09.744869
495	218	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-27 10:59:09.744869	2025-02-27 10:59:09.74487
496	218	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-27 10:59:09.744871	2025-02-27 10:59:09.744871
497	218	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-27 10:59:09.744872	2025-02-27 10:59:09.744873
498	218	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-27 10:59:09.744873	2025-02-27 10:59:09.744874
499	218	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-27 10:59:09.744875	2025-02-27 10:59:09.744875
500	218	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-27 10:59:09.744876	2025-02-27 10:59:09.744876
501	218	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-27 10:59:09.744877	2025-02-27 10:59:09.744878
502	218	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-27 10:59:09.744878	2025-02-27 10:59:09.744879
503	219	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-27 10:59:09.746593	2025-02-27 10:59:09.746594
504	220	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-27 10:59:09.746951	2025-02-27 10:59:09.746952
505	220	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-27 10:59:09.746953	2025-02-27 10:59:09.746954
506	220	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-27 10:59:09.746954	2025-02-27 10:59:09.746955
507	221		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-02-27 11:08:07.840884	2025-02-27 11:08:07.840887
508	222		1.00	PC	10500.00	PC CAMERA	2025-02-27 11:08:07.842177	2025-02-27 11:08:07.842178
509	223		1.00	EA	1800.00	MOUSE PAD	2025-02-27 11:08:07.84273	2025-02-27 11:08:07.842731
510	224	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-02-27 11:08:07.843239	2025-02-27 11:08:07.84324
511	225	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-02-27 11:08:07.844058	2025-02-27 11:08:07.844059
512	225	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-02-27 11:08:07.84406	2025-02-27 11:08:07.844061
513	225	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-02-27 11:08:07.844061	2025-02-27 11:08:07.844062
514	225	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-02-27 11:08:07.844063	2025-02-27 11:08:07.844063
515	226	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-02-27 11:08:07.845334	2025-02-27 11:08:07.845335
516	227	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-02-27 11:08:07.845803	2025-02-27 11:08:07.845803
517	228	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-02-27 11:08:07.84639	2025-02-27 11:08:07.84639
518	228	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-02-27 11:08:07.846391	2025-02-27 11:08:07.846392
519	228	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-02-27 11:08:07.846392	2025-02-27 11:08:07.846393
520	228	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-02-27 11:08:07.846394	2025-02-27 11:08:07.846394
521	228	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-02-27 11:08:07.846395	2025-02-27 11:08:07.846396
522	228	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-02-27 11:08:07.846397	2025-02-27 11:08:07.846397
523	228	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-02-27 11:08:07.846398	2025-02-27 11:08:07.846399
524	228	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-02-27 11:08:07.846399	2025-02-27 11:08:07.8464
525	228	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-02-27 11:08:07.8464	2025-02-27 11:08:07.846401
526	229	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-02-27 11:08:07.847537	2025-02-27 11:08:07.847538
527	230	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-02-27 11:08:07.847825	2025-02-27 11:08:07.847826
528	230	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-02-27 11:08:07.847827	2025-02-27 11:08:07.847827
529	230	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-02-27 11:08:07.847828	2025-02-27 11:08:07.847829
530	231		0.00	CT	2750.00	POTATO CHIPS FOR MINI BAR	2025-03-01 13:38:31.108033	2025-03-01 13:38:31.108036
531	232		1.00	PC	10500.00	PC CAMERA	2025-03-01 13:38:31.114822	2025-03-01 13:38:31.114824
532	233		1.00	EA	1800.00	MOUSE PAD	2025-03-01 13:38:31.115397	2025-03-01 13:38:31.115397
533	234	99PRD012070	20.00	KG	857.00	TOMATO CHERRY RED SMALL	2025-03-01 13:38:31.116359	2025-03-01 13:38:31.11636
534	235	99PRD010725	34.00	CT	36000.00	BUTTER UNSALTED 82%BF 1 LB	2025-03-01 13:38:31.117599	2025-03-01 13:38:31.1176
535	235	99PRD011023	10.00	CT	16284.00	EGG YOLK SUGAR PASTEURIZED FRZ	2025-03-01 13:38:31.117601	2025-03-01 13:38:31.117602
536	235	99PRD011027	10.00	CT	8000.00	EGG WHITE PASTEURIZED FRZ	2025-03-01 13:38:31.117602	2025-03-01 13:38:31.117603
537	235	99PRD011031	75.00	CT	9000.00	EGG WHOLE W/CITRIC ACID PASTEU RIZED FRZ	2025-03-01 13:38:31.117604	2025-03-01 13:38:31.117605
538	236	99PRD010383	840.00	CT	1350.00	WATER SPRING PET 500ML	2025-03-01 13:38:31.118681	2025-03-01 13:38:31.118682
539	237	99PRD75912	10.00	CT	2982.00	MILK OAT UNSWEETENED 32 OZ	2025-03-01 13:38:31.119491	2025-03-01 13:38:31.119491
540	238	99PRD010692	20.00	KG	4180.00	BERRY BLUEBERRY 12X6 OZ	2025-03-01 13:38:31.120317	2025-03-01 13:38:31.120318
541	238	99PRD010693	10.00	KG	6000.00	BERRY RASPBERRY	2025-03-01 13:38:31.120319	2025-03-01 13:38:31.120319
542	238	99PRD010694	40.00	KG	2700.00	BERRY STRAWBERRY SMALL	2025-03-01 13:38:31.12032	2025-03-01 13:38:31.120321
543	238	99PRD010748	500.00	KG	145.00	CARROT JUMBO	2025-03-01 13:38:31.120322	2025-03-01 13:38:31.120322
544	238	99PRD011389	1000.00	KG	600.00	MELON HONEYDEW JUMBO 5-6CT/35L B	2025-03-01 13:38:31.120323	2025-03-01 13:38:31.120324
545	238	99PRD011390	1500.00	KG	405.00	MELON WATERMELON RED 65LB	2025-03-01 13:38:31.120324	2025-03-01 13:38:31.120325
546	238	99PRD011458	100.00	KG	1420.00	MUSHROOM BUTTON EXPORT MEDIUM CLEANED	2025-03-01 13:38:31.120326	2025-03-01 13:38:31.120326
547	238	99PRD012068	800.00	KG	430.00	TOMATO 6 X 6 BULK PACK RED	2025-03-01 13:38:31.120327	2025-03-01 13:38:31.120328
548	238	99PRD24469	1000.00	KG	320.00	PINEAPPLE GOLDEN 5-6CT/25LB	2025-03-01 13:38:31.120328	2025-03-01 13:38:31.120329
549	239	99PRD011754	20.00	CA	11975.00	RICE JASMINE	2025-03-01 13:38:31.121758	2025-03-01 13:38:31.121759
550	240	99PRD010787	1.00	CT	5784.00	CHEESE CAMEMBERT 8 OZ/250 GR	2025-03-01 13:38:31.12215	2025-03-01 13:38:31.122151
551	240	99PRD010800	1.00	CT	47875.00	CHEESE GRUYERE SWISS	2025-03-01 13:38:31.122152	2025-03-01 13:38:31.122153
552	240	99PRD75951	150.00	KG	1786.00	BEAN FRENCH	2025-03-01 13:38:31.122154	2025-03-01 13:38:31.122154
\.


--
-- Data for Name: upload_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.upload_orders (id, upload_id, order_no, order_date, currency, ship_code, delivery_date, supplier_info, notes, status, created_at, updated_at) FROM stdin;
1	10	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:29:01.703593	2025-02-09 09:29:01.703599
2	10	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.707143	2025-02-09 09:29:01.707145
3	10	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.711593	2025-02-09 09:29:01.711594
4	10	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.712403	2025-02-09 09:29:01.712404
5	10	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:29:01.712979	2025-02-09 09:29:01.71298
6	10	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:29:01.713702	2025-02-09 09:29:01.713703
7	10	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:29:01.716138	2025-02-09 09:29:01.716139
8	10	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.717441	2025-02-09 09:29:01.717442
9	10	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.717975	2025-02-09 09:29:01.717976
10	10	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:29:01.719048	2025-02-09 09:29:01.719049
11	11	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:31:54.449441	2025-02-09 09:31:54.449443
12	11	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.451097	2025-02-09 09:31:54.451099
13	11	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.45362	2025-02-09 09:31:54.453621
14	11	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.455239	2025-02-09 09:31:54.455241
15	11	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:31:54.456227	2025-02-09 09:31:54.456228
16	11	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:31:54.457006	2025-02-09 09:31:54.457007
17	11	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:31:54.45892	2025-02-09 09:31:54.458922
18	11	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.459623	2025-02-09 09:31:54.459625
19	11	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.460212	2025-02-09 09:31:54.460213
20	11	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:31:54.461696	2025-02-09 09:31:54.461697
21	12	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:03.086962	2025-02-09 09:32:03.086967
22	12	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.088487	2025-02-09 09:32:03.088489
23	12	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.089518	2025-02-09 09:32:03.089519
24	12	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.09035	2025-02-09 09:32:03.090351
25	12	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:03.09126	2025-02-09 09:32:03.091262
26	12	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:03.092486	2025-02-09 09:32:03.092487
27	12	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:03.093761	2025-02-09 09:32:03.093763
28	12	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.094343	2025-02-09 09:32:03.094344
29	12	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.094945	2025-02-09 09:32:03.094946
30	12	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:03.096893	2025-02-09 09:32:03.096895
31	13	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:49.632064	2025-02-09 09:32:49.632067
32	13	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.633956	2025-02-09 09:32:49.633957
33	13	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.635781	2025-02-09 09:32:49.635783
34	13	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.636703	2025-02-09 09:32:49.636704
35	13	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:49.637494	2025-02-09 09:32:49.637495
36	13	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:49.638258	2025-02-09 09:32:49.638259
37	13	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:32:49.639857	2025-02-09 09:32:49.639858
38	13	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.640603	2025-02-09 09:32:49.640604
39	13	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.641193	2025-02-09 09:32:49.641194
40	13	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:32:49.643117	2025-02-09 09:32:49.643118
41	14	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:35:52.470569	2025-02-09 09:35:52.470572
42	14	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.471938	2025-02-09 09:35:52.47194
43	14	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.473851	2025-02-09 09:35:52.473852
44	14	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.475068	2025-02-09 09:35:52.475069
45	14	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:35:52.475917	2025-02-09 09:35:52.475918
46	14	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:35:52.47657	2025-02-09 09:35:52.476571
47	14	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:35:52.478131	2025-02-09 09:35:52.478132
48	14	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.478672	2025-02-09 09:35:52.478673
49	14	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.479307	2025-02-09 09:35:52.479308
50	14	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:35:52.480665	2025-02-09 09:35:52.480666
51	15	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:38:25.408351	2025-02-09 09:38:25.408354
52	15	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.41002	2025-02-09 09:38:25.410021
53	15	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.411824	2025-02-09 09:38:25.411826
54	15	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.412634	2025-02-09 09:38:25.412635
55	15	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:38:25.413356	2025-02-09 09:38:25.413358
56	15	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:38:25.414783	2025-02-09 09:38:25.414784
57	15	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:38:25.416149	2025-02-09 09:38:25.41615
58	15	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.416784	2025-02-09 09:38:25.416785
59	15	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.41742	2025-02-09 09:38:25.417421
60	15	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:38:25.418399	2025-02-09 09:38:25.4184
61	16	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:45:12.525345	2025-02-09 09:45:12.525348
62	16	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.527392	2025-02-09 09:45:12.527393
63	16	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.529226	2025-02-09 09:45:12.529227
64	16	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.529945	2025-02-09 09:45:12.529946
65	16	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:45:12.530718	2025-02-09 09:45:12.530719
66	16	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:45:12.531281	2025-02-09 09:45:12.531282
67	16	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 09:45:12.53285	2025-02-09 09:45:12.532851
68	16	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.533429	2025-02-09 09:45:12.53343
69	16	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.533979	2025-02-09 09:45:12.533979
70	16	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 09:45:12.53537	2025-02-09 09:45:12.535371
71	17	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 13:26:31.976545	2025-02-09 13:26:31.976547
72	17	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.977968	2025-02-09 13:26:31.97797
73	17	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.98	2025-02-09 13:26:31.980001
74	17	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.981046	2025-02-09 13:26:31.981047
75	17	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 13:26:31.981612	2025-02-09 13:26:31.981613
76	17	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 13:26:31.98217	2025-02-09 13:26:31.982171
77	17	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 13:26:31.983576	2025-02-09 13:26:31.983577
78	17	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.984098	2025-02-09 13:26:31.984098
79	17	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.984692	2025-02-09 13:26:31.984693
80	17	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 13:26:31.98594	2025-02-09 13:26:31.985941
82	29	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.686381	2025-02-09 14:25:12.686383
83	29	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.690046	2025-02-09 14:25:12.690047
84	29	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.69134	2025-02-09 14:25:12.691341
85	29	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:25:12.692605	2025-02-09 14:25:12.692606
86	29	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:25:12.694039	2025-02-09 14:25:12.69404
87	29	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:25:12.696213	2025-02-09 14:25:12.696213
88	29	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.697322	2025-02-09 14:25:12.697324
89	29	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.6981	2025-02-09 14:25:12.698103
90	29	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:25:12.699944	2025-02-09 14:25:12.699945
81	29	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-09 14:25:12.684694	2025-02-09 14:35:08.84886
92	30	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.172948	2025-02-09 14:35:48.172949
93	30	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.174999	2025-02-09 14:35:48.175
94	30	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.175692	2025-02-09 14:35:48.175694
95	30	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:35:48.176318	2025-02-09 14:35:48.17632
96	30	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:35:48.176898	2025-02-09 14:35:48.176899
97	30	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:35:48.179003	2025-02-09 14:35:48.179004
98	30	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.179578	2025-02-09 14:35:48.179578
99	30	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.181273	2025-02-09 14:35:48.181276
100	30	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:35:48.182711	2025-02-09 14:35:48.182713
91	30	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-09 14:35:48.171768	2025-02-09 14:35:52.655966
102	31	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.040565	2025-02-09 14:43:35.040568
103	31	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.044629	2025-02-09 14:43:35.044631
104	31	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.045795	2025-02-09 14:43:35.045796
105	31	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:43:35.046909	2025-02-09 14:43:35.04691
106	31	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:43:35.047965	2025-02-09 14:43:35.047967
107	31	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-09 14:43:35.052452	2025-02-09 14:43:35.052454
108	31	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.053548	2025-02-09 14:43:35.053549
109	31	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.054554	2025-02-09 14:43:35.054555
110	31	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-09 14:43:35.056177	2025-02-09 14:43:35.056179
101	31	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-09 14:43:35.039021	2025-02-09 14:43:39.515436
111	32	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 05:39:42.679535	2025-02-10 05:39:42.679538
112	32	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 05:39:42.68106	2025-02-10 05:39:42.681062
113	32	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 05:39:42.684634	2025-02-10 05:39:42.684636
114	32	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 05:39:42.685369	2025-02-10 05:39:42.68537
115	32	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 05:39:42.685942	2025-02-10 05:39:42.685943
116	32	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 05:39:42.686597	2025-02-10 05:39:42.686598
117	32	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 05:39:42.688191	2025-02-10 05:39:42.688192
119	32	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 05:39:42.689316	2025-02-10 05:39:42.689317
120	32	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 05:39:42.69051	2025-02-10 05:39:42.690511
118	32	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 05:39:42.688672	2025-02-10 05:39:52.724778
121	33	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:11:03.420918	2025-02-10 06:11:03.420921
122	33	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:11:03.422476	2025-02-10 06:11:03.422477
123	33	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:11:03.4243	2025-02-10 06:11:03.424301
124	33	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:11:03.425054	2025-02-10 06:11:03.425055
125	33	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:11:03.426272	2025-02-10 06:11:03.426273
126	33	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:11:03.426961	2025-02-10 06:11:03.426962
127	33	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:11:03.429619	2025-02-10 06:11:03.42962
128	33	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:11:03.430186	2025-02-10 06:11:03.430187
129	33	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:11:03.430757	2025-02-10 06:11:03.430758
130	33	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:11:03.431878	2025-02-10 06:11:08.485716
131	34	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:17:38.040561	2025-02-10 06:17:38.040564
132	34	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:17:38.041539	2025-02-10 06:17:38.041541
133	34	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:17:38.043429	2025-02-10 06:17:38.04343
134	34	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:17:38.044037	2025-02-10 06:17:38.044038
135	34	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:17:38.044752	2025-02-10 06:17:38.044753
136	34	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:17:38.045262	2025-02-10 06:17:38.045262
137	34	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:17:38.047085	2025-02-10 06:17:38.047086
138	34	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:17:38.047655	2025-02-10 06:17:38.047656
140	34	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:17:38.049398	2025-02-10 06:17:38.049399
139	34	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:17:38.048181	2025-02-10 06:17:43.789336
141	35	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:23:01.452566	2025-02-10 06:23:01.452568
142	35	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:23:01.454365	2025-02-10 06:23:01.454367
143	35	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:23:01.45705	2025-02-10 06:23:01.457052
144	35	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:23:01.457891	2025-02-10 06:23:01.457892
145	35	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:23:01.458635	2025-02-10 06:23:01.458635
146	35	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:23:01.459434	2025-02-10 06:23:01.459435
147	35	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:23:01.461349	2025-02-10 06:23:01.46135
148	35	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:23:01.462145	2025-02-10 06:23:01.462146
149	35	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:23:01.462917	2025-02-10 06:23:01.462918
150	35	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:23:01.475905	2025-02-10 06:23:09.310614
151	36	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:27:24.418619	2025-02-10 06:27:24.418622
152	36	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.419598	2025-02-10 06:27:24.4196
153	36	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.420641	2025-02-10 06:27:24.420642
154	36	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.421224	2025-02-10 06:27:24.421226
155	36	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:27:24.422367	2025-02-10 06:27:24.422368
156	36	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:27:24.423625	2025-02-10 06:27:24.423628
157	36	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-10 06:27:24.42588	2025-02-10 06:27:24.425882
158	36	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.426465	2025-02-10 06:27:24.426466
159	36	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.427306	2025-02-10 06:27:24.427307
160	36	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-10 06:27:24.428989	2025-02-10 06:27:24.42899
162	37	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.912523	2025-02-10 06:38:32.374387
163	37	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.913501	2025-02-10 06:38:32.381647
164	37	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.914183	2025-02-10 06:38:32.391317
165	37	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 06:33:55.914799	2025-02-10 06:38:32.407625
166	37	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 06:33:55.915464	2025-02-10 06:38:32.414909
167	37	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 06:33:55.916856	2025-02-10 06:38:32.422256
168	37	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.917438	2025-02-10 06:38:32.450573
169	37	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.918085	2025-02-10 06:38:32.457543
170	37	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 06:33:55.919213	2025-02-10 06:38:32.464367
161	37	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 06:33:55.911833	2025-02-10 06:38:32.362645
172	38	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.123359	2025-02-10 13:52:30.747279
173	38	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.126448	2025-02-10 13:52:30.802215
174	38	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.127206	2025-02-10 13:52:30.82715
175	38	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 13:52:13.127693	2025-02-10 13:52:30.850897
171	38	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 13:52:13.121107	2025-02-10 13:52:30.64002
177	38	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 13:52:13.131246	2025-02-10 13:52:30.899686
178	38	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.131685	2025-02-10 13:52:30.935172
179	38	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.132224	2025-02-10 13:52:30.947088
180	38	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-10 13:52:13.134718	2025-02-10 13:52:31.029388
176	38	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-10 13:52:13.128943	2025-02-10 13:52:30.879189
182	39	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.850618	2025-02-14 01:10:46.086545
183	39	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.865473	2025-02-14 01:10:46.099715
184	39	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.877748	2025-02-14 01:10:46.113136
185	39	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-14 01:09:35.879199	2025-02-14 01:10:46.125112
181	39	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-14 01:09:35.832765	2025-02-14 01:10:46.06746
187	39	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-14 01:09:35.884227	2025-02-14 01:10:46.150739
188	39	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.885389	2025-02-14 01:10:46.164312
189	39	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.886484	2025-02-14 01:10:46.187137
190	39	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-14 01:09:35.887766	2025-02-14 01:10:46.196863
186	39	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-14 01:09:35.881002	2025-02-14 01:10:46.138122
192	40	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.801027	2025-02-27 10:37:20.223184
193	40	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.807923	2025-02-27 10:37:20.231611
194	40	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.808509	2025-02-27 10:37:20.239675
195	40	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:37:12.809487	2025-02-27 10:37:20.247491
191	40	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:37:12.795179	2025-02-27 10:37:20.175679
197	40	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:37:12.812913	2025-02-27 10:37:20.263273
198	40	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.81383	2025-02-27 10:37:20.271578
199	40	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.814669	2025-02-27 10:37:20.278325
200	40	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:37:12.815871	2025-02-27 10:37:20.285682
196	40	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:37:12.810486	2025-02-27 10:37:20.255334
202	41	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.703427	2025-02-27 10:50:36.708544
203	41	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.707601	2025-02-27 10:50:36.718834
204	41	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.708918	2025-02-27 10:50:36.730228
205	41	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:50:25.709762	2025-02-27 10:50:36.753493
201	41	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:50:25.701009	2025-02-27 10:50:36.693751
207	41	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:50:25.730421	2025-02-27 10:50:36.771011
208	41	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.732828	2025-02-27 10:50:36.781943
209	41	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.748425	2025-02-27 10:50:36.793036
210	41	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:50:25.761318	2025-02-27 10:50:36.801133
206	41	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 10:50:25.710483	2025-02-27 10:50:36.763727
211	42	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 10:59:09.734922	2025-02-27 10:59:09.734925
214	42	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 10:59:09.739427	2025-02-27 10:59:09.739428
215	42	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 10:59:09.740146	2025-02-27 10:59:09.740148
213	42	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:59:09.738494	2025-02-27 10:59:16.240775
216	42	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 10:59:09.741093	2025-02-27 10:59:09.741094
217	42	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 10:59:09.743232	2025-02-27 10:59:09.743234
218	42	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 10:59:09.743872	2025-02-27 10:59:09.743873
219	42	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 10:59:09.744579	2025-02-27 10:59:09.74458
220	42	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 10:59:09.745938	2025-02-27 10:59:09.745939
212	42	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 10:59:09.736457	2025-02-27 10:59:16.194858
221	43	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 11:08:07.838304	2025-02-27 11:08:07.838306
223	43	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 11:08:07.841915	2025-02-27 11:08:07.841916
224	43	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 11:08:07.842508	2025-02-27 11:08:07.842509
226	43	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 11:08:07.843557	2025-02-27 11:08:07.843558
225	43	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-02-27 11:08:07.843027	2025-02-27 11:08:26.062361
227	43	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		pending	2025-02-27 11:08:07.845066	2025-02-27 11:08:07.845067
228	43	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 11:08:07.845611	2025-02-27 11:08:07.845612
229	43	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 11:08:07.846142	2025-02-27 11:08:07.846143
230	43	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		pending	2025-02-27 11:08:07.847291	2025-02-27 11:08:07.847292
222	43	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-02-27 11:08:07.840224	2025-02-27 11:08:26.045939
233	44	PO2056700	2024-07-10 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.114278	2025-03-01 13:38:58.560059
234	44	PO2057096	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.115159	2025-03-01 13:38:58.56903
235	44	PO67904411	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-03-01 13:38:31.115908	2025-03-01 13:38:58.578083
236	44	PO67904414	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-03-01 13:38:31.116963	2025-03-01 13:38:58.587832
237	44	PO67904423	2024-06-27 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-03-01 13:38:31.118414	2025-03-01 13:38:58.596606
231	44	PO2055770	2024-07-03 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;fleetservicesML@rccl.com&#10;PH:954-517-3478		confirmed	2025-03-01 13:38:31.055671	2025-03-01 13:38:58.513217
232	44	PO2056414	2024-07-09 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.104621	2025-03-01 13:38:58.5463
238	44	PO67912134	2024-07-05 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.11897	2025-03-01 13:38:58.611159
239	44	PO67916549	2024-07-11 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.120029	2025-03-01 13:38:58.620841
240	44	PO67917980	2024-07-12 00:00:00	JPY	ML-0954	2024-07-14 00:00:00	CELEBRITY MILLENNIUM : ML-0954&#10;FINAL DESTINATION : TOKYO (YOKOHAMA)&#10;PORT CODE: YOK&#10;LOADING DATE: JULY 14 2024&#10;***********************************************&#10;All deliveries must arrive at Final Destination by 7AM&#10;Local time&#10;******************************************&#10;RCCL's STANDARD TERMS AND CONDITIONS FOR PURCHASE ORDERS&#10;APPLY.  EXPORT CERTIFICATES AND/OR MSDS MUST ACCOMPANY ALL&#10;APPLICABLE SHIPMENTS.&#10;PO Terms and Conditions are available at&#10;https://royalxchange.rccl.com&#10;Product recall notices, bulletins or other product specific&#10;notifications must be sent to ServiceLetters@rccl.com&#10;**************************************&#10;ALL PALLETS MUST BE I.P.P.C. STAMPED AND COMPLIANT&#10;**************************************&#10;ALL Delivery DATES, CERTIFICATION, PALLETIZATION and PASS&#10;DRIVER REQUIREMENTS are listed on the RCCL Supplier Website:&#10;(Loading Schedule/Routing Guide/PASS)&#10;http://royalxchange.rccl.com&#10;********************************************&#10;Any questions please contact&#10;Gian Carlo San Juan&#10;PH:954-517-3478&#10;fleetservicesML@rccl.com		confirmed	2025-03-01 13:38:31.121418	2025-03-01 13:38:58.628148
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, hashed_password, full_name, is_active, is_superuser, created_at, updated_at, role) FROM stdin;
1	admin@example.com	$2b$12$ygGWt0zCAIOMLEPiSENkpOH3r05F2.LV1IwHDtdHpqfQ3jnuLrBlG	系统管理员	t	t	2025-02-27 09:22:47.933531	2025-02-27 09:22:47.933534	superadmin
2	123@gmail.com	$2b$12$09jHBFs4YQh1TjAbXBy//.orYyu2eCsZXdLQ5RkV3pw60M3MI/Ve2	Terry	t	f	2025-02-27 09:38:00.512793	2025-02-27 09:38:15.098111	admin
\.


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_id_seq', 5, true);


--
-- Name: companies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.companies_id_seq', 2, true);


--
-- Name: countries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.countries_id_seq', 5, true);


--
-- Name: deliveries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deliveries_id_seq', 1, false);


--
-- Name: email_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.email_templates_id_seq', 1, true);


--
-- Name: inventories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.inventories_id_seq', 1, false);


--
-- Name: notification_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notification_history_id_seq', 5, true);


--
-- Name: order_analyses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_analyses_id_seq', 90, true);


--
-- Name: order_analysis_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_analysis_items_id_seq', 207, true);


--
-- Name: order_assignments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_assignments_id_seq', 1, false);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 224, true);


--
-- Name: order_processing_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_processing_items_id_seq', 22, true);


--
-- Name: order_uploads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_uploads_id_seq', 44, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 101, true);


--
-- Name: ports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ports_id_seq', 2, true);


--
-- Name: product_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.product_history_id_seq', 213, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.products_id_seq', 364, true);


--
-- Name: ships_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ships_id_seq', 2, true);


--
-- Name: supplier_product_pricing_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.supplier_product_pricing_id_seq', 1, false);


--
-- Name: suppliers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.suppliers_id_seq', 4, true);


--
-- Name: upload_order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.upload_order_items_id_seq', 552, true);


--
-- Name: upload_orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.upload_orders_id_seq', 240, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 2, true);


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: categories categories_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_code_key UNIQUE (code);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- Name: countries countries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.countries
    ADD CONSTRAINT countries_pkey PRIMARY KEY (id);


--
-- Name: deliveries deliveries_delivery_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deliveries
    ADD CONSTRAINT deliveries_delivery_no_key UNIQUE (delivery_no);


--
-- Name: deliveries deliveries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deliveries
    ADD CONSTRAINT deliveries_pkey PRIMARY KEY (id);


--
-- Name: email_templates email_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_templates
    ADD CONSTRAINT email_templates_pkey PRIMARY KEY (id);


--
-- Name: inventories inventories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_pkey PRIMARY KEY (id);


--
-- Name: notification_history notification_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_history
    ADD CONSTRAINT notification_history_pkey PRIMARY KEY (id);


--
-- Name: order_analyses order_analyses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analyses
    ADD CONSTRAINT order_analyses_pkey PRIMARY KEY (id);


--
-- Name: order_analysis_items order_analysis_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analysis_items
    ADD CONSTRAINT order_analysis_items_pkey PRIMARY KEY (id);


--
-- Name: order_assignments order_assignments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_assignments
    ADD CONSTRAINT order_assignments_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: order_processing_items order_processing_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_processing_items
    ADD CONSTRAINT order_processing_items_pkey PRIMARY KEY (id);


--
-- Name: order_uploads order_uploads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_uploads
    ADD CONSTRAINT order_uploads_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_no_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_no_key UNIQUE (order_no);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: ports ports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ports
    ADD CONSTRAINT ports_pkey PRIMARY KEY (id);


--
-- Name: product_history product_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: ships ships_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ships
    ADD CONSTRAINT ships_pkey PRIMARY KEY (id);


--
-- Name: supplier_categories supplier_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_categories
    ADD CONSTRAINT supplier_categories_pkey PRIMARY KEY (supplier_id, category_id);


--
-- Name: supplier_product_pricing supplier_product_pricing_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_product_pricing
    ADD CONSTRAINT supplier_product_pricing_pkey PRIMARY KEY (id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: products uix_country_product_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT uix_country_product_name UNIQUE (country_id, name);


--
-- Name: supplier_product_pricing uix_supplier_product_pricing; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_product_pricing
    ADD CONSTRAINT uix_supplier_product_pricing UNIQUE (supplier_id, product_id, effective_from);


--
-- Name: upload_order_items upload_order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_order_items
    ADD CONSTRAINT upload_order_items_pkey PRIMARY KEY (id);


--
-- Name: upload_orders upload_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_orders
    ADD CONSTRAINT upload_orders_pkey PRIMARY KEY (id);


--
-- Name: supplier_categories uq_supplier_category; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_categories
    ADD CONSTRAINT uq_supplier_category UNIQUE (supplier_id, category_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: ix_categories_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_categories_id ON public.categories USING btree (id);


--
-- Name: ix_companies_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_companies_id ON public.companies USING btree (id);


--
-- Name: ix_countries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_countries_id ON public.countries USING btree (id);


--
-- Name: ix_deliveries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deliveries_id ON public.deliveries USING btree (id);


--
-- Name: ix_email_templates_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_email_templates_id ON public.email_templates USING btree (id);


--
-- Name: ix_inventories_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_inventories_id ON public.inventories USING btree (id);


--
-- Name: ix_notification_history_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notification_history_id ON public.notification_history USING btree (id);


--
-- Name: ix_order_analyses_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_analyses_id ON public.order_analyses USING btree (id);


--
-- Name: ix_order_analysis_items_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_analysis_items_id ON public.order_analysis_items USING btree (id);


--
-- Name: ix_order_assignments_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_assignments_id ON public.order_assignments USING btree (id);


--
-- Name: ix_order_items_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_items_id ON public.order_items USING btree (id);


--
-- Name: ix_order_processing_items_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_processing_items_id ON public.order_processing_items USING btree (id);


--
-- Name: ix_order_uploads_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_order_uploads_id ON public.order_uploads USING btree (id);


--
-- Name: ix_orders_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_orders_id ON public.orders USING btree (id);


--
-- Name: ix_ports_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ports_id ON public.ports USING btree (id);


--
-- Name: ix_product_history_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_product_history_id ON public.product_history USING btree (id);


--
-- Name: ix_products_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_products_id ON public.products USING btree (id);


--
-- Name: ix_ships_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ships_id ON public.ships USING btree (id);


--
-- Name: ix_supplier_product_pricing_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_supplier_product_pricing_id ON public.supplier_product_pricing USING btree (id);


--
-- Name: ix_suppliers_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_suppliers_id ON public.suppliers USING btree (id);


--
-- Name: ix_upload_order_items_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_upload_order_items_id ON public.upload_order_items USING btree (id);


--
-- Name: ix_upload_orders_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_upload_orders_id ON public.upload_orders USING btree (id);


--
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- Name: companies companies_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: deliveries deliveries_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deliveries
    ADD CONSTRAINT deliveries_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: inventories inventories_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: inventories inventories_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.inventories
    ADD CONSTRAINT inventories_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: notification_history notification_history_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_history
    ADD CONSTRAINT notification_history_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: notification_history notification_history_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_history
    ADD CONSTRAINT notification_history_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: order_analyses order_analyses_upload_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analyses
    ADD CONSTRAINT order_analyses_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES public.order_uploads(id);


--
-- Name: order_analysis_items order_analysis_items_analysis_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analysis_items
    ADD CONSTRAINT order_analysis_items_analysis_id_fkey FOREIGN KEY (analysis_id) REFERENCES public.order_analyses(id);


--
-- Name: order_analysis_items order_analysis_items_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analysis_items
    ADD CONSTRAINT order_analysis_items_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: order_analysis_items order_analysis_items_matched_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_analysis_items
    ADD CONSTRAINT order_analysis_items_matched_product_id_fkey FOREIGN KEY (matched_product_id) REFERENCES public.products(id);


--
-- Name: order_assignments order_assignments_analysis_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_assignments
    ADD CONSTRAINT order_assignments_analysis_item_id_fkey FOREIGN KEY (analysis_item_id) REFERENCES public.order_analysis_items(id);


--
-- Name: order_assignments order_assignments_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_assignments
    ADD CONSTRAINT order_assignments_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: order_items order_items_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: order_processing_items order_processing_items_order_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_processing_items
    ADD CONSTRAINT order_processing_items_order_item_id_fkey FOREIGN KEY (order_item_id) REFERENCES public.order_items(id);


--
-- Name: order_processing_items order_processing_items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_processing_items
    ADD CONSTRAINT order_processing_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: order_uploads order_uploads_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_uploads
    ADD CONSTRAINT order_uploads_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: order_uploads order_uploads_ship_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_uploads
    ADD CONSTRAINT order_uploads_ship_id_fkey FOREIGN KEY (ship_id) REFERENCES public.ships(id);


--
-- Name: orders orders_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id);


--
-- Name: orders orders_port_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_port_id_fkey FOREIGN KEY (port_id) REFERENCES public.ports(id);


--
-- Name: orders orders_ship_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_ship_id_fkey FOREIGN KEY (ship_id) REFERENCES public.ships(id);


--
-- Name: ports ports_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ports
    ADD CONSTRAINT ports_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: product_history product_history_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: product_history product_history_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: product_history product_history_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: product_history product_history_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_history
    ADD CONSTRAINT product_history_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: products products_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id);


--
-- Name: products products_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: products products_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: ships ships_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ships
    ADD CONSTRAINT ships_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id);


--
-- Name: supplier_categories supplier_categories_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_categories
    ADD CONSTRAINT supplier_categories_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE CASCADE;


--
-- Name: supplier_categories supplier_categories_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_categories
    ADD CONSTRAINT supplier_categories_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id) ON DELETE CASCADE;


--
-- Name: supplier_product_pricing supplier_product_pricing_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_product_pricing
    ADD CONSTRAINT supplier_product_pricing_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: supplier_product_pricing supplier_product_pricing_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.supplier_product_pricing
    ADD CONSTRAINT supplier_product_pricing_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: suppliers suppliers_country_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_country_id_fkey FOREIGN KEY (country_id) REFERENCES public.countries(id);


--
-- Name: upload_order_items upload_order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_order_items
    ADD CONSTRAINT upload_order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.upload_orders(id);


--
-- Name: upload_orders upload_orders_upload_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.upload_orders
    ADD CONSTRAINT upload_orders_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES public.order_uploads(id);


--
-- PostgreSQL database dump complete
--

