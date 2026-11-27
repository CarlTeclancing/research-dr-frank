-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: corece_db
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_categories`
--

DROP TABLE IF EXISTS `activity_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_categories`
--

LOCK TABLES `activity_categories` WRITE;
/*!40000 ALTER TABLE `activity_categories` DISABLE KEYS */;
INSERT INTO `activity_categories` VALUES (1,'Research','research',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(2,'Conferences and Workshops','conferences-and-workshops',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(3,'Training and Capacity Building','training-and-capacity-building',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(4,'Community Outreach','community-outreach',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(5,'Seminars and Presentations','seminars-and-presentations',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(6,'Collaborations and Partnerships','collaborations-and-partnerships',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(7,'Projects and Initiatives','projects-and-initiatives',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22'),(8,'Meetings and Events','meetings-and-events',NULL,'2026-11-24 12:25:22','2026-11-24 12:25:22');
/*!40000 ALTER TABLE `activity_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `activity_events`
--

DROP TABLE IF EXISTS `activity_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_events` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(280) NOT NULL,
  `description` longtext NOT NULL,
  `event_date` date NOT NULL,
  `event_time` time DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `cover_image_url` varchar(2048) DEFAULT NULL,
  `cover_image_public_id` varchar(255) DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `external_url` varchar(2048) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `idx_activity_event_date` (`event_date`),
  KEY `idx_activity_event_status_date` (`status`,`event_date`),
  KEY `idx_activity_event_category` (`category_id`),
  KEY `idx_activity_event_featured` (`is_featured`),
  CONSTRAINT `fk_activity_event_category` FOREIGN KEY (`category_id`) REFERENCES `activity_categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_events`
--

LOCK TABLES `activity_events` WRITE;
/*!40000 ALTER TABLE `activity_events` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `activity_images`
--

DROP TABLE IF EXISTS `activity_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `activity_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `event_id` int(11) NOT NULL,
  `image_url` varchar(2048) NOT NULL,
  `public_id` varchar(255) NOT NULL,
  `caption` varchar(500) DEFAULT NULL,
  `alt_text` varchar(500) DEFAULT NULL,
  `display_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `public_id` (`public_id`),
  KEY `idx_activity_image_event` (`event_id`),
  KEY `idx_activity_image_order` (`event_id`,`display_order`),
  CONSTRAINT `fk_activity_image_event` FOREIGN KEY (`event_id`) REFERENCES `activity_events` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_images`
--

LOCK TABLES `activity_images` WRITE;
/*!40000 ALTER TABLE `activity_images` DISABLE KEYS */;
/*!40000 ALTER TABLE `activity_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `contact_messages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `status` enum('new','read','replied') DEFAULT 'new',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pages`
--

DROP TABLE IF EXISTS `pages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `meta_description` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pages`
--

LOCK TABLES `pages` WRITE;
/*!40000 ALTER TABLE `pages` DISABLE KEYS */;
INSERT INTO `pages` VALUES (1,'home','The Architecture of Unbroken Reality','{\"hero\":{\"title\":\"The Architecture of Unbroken Reality\",\"subtitle\":\"Continuum Research Center\",\"description\":\"CoReCe is a pioneering scientific institution dedicated to exploring the fundamental nature of continuous reality. We bridge theoretical frameworks with experimental methodologies to advance humanity\'s understanding of the universe at every scale.\"},\"domains\":[{\"title\":\"Fundamental Continuum Science\",\"description\":\"Exploring the mathematical foundations that govern continuous systems across all scales of reality.\",\"icon\":\"atom\"},{\"title\":\"Continuum Engineering\",\"description\":\"Applying continuum principles to engineer novel solutions for complex real-world challenges.\",\"icon\":\"cog\"},{\"title\":\"Computational Methods\",\"description\":\"Developing cutting-edge numerical and computational techniques for modeling continuum phenomena.\",\"icon\":\"cpu\"}]}','CoReCe - Pioneering research in continuum science and engineering','2026-11-24 08:38:03'),(2,'about','About CoReCe','{\"vision\":\"To be the world\'s foremost center for continuum research, unlocking the hidden architecture of reality through rigorous scientific inquiry and transformative innovation.\",\"mission\":\"We advance human knowledge by investigating the continuous nature of physical systems and translate our discoveries into technologies that benefit society.\",\"values\":[{\"title\":\"Scientific Rigor\",\"description\":\"We uphold the highest standards of research integrity and methodological precision.\"},{\"title\":\"Intellectual Courage\",\"description\":\"We pursue unconventional ideas and challenge established paradigms when evidence demands it.\"},{\"title\":\"Collaborative Spirit\",\"description\":\"We believe breakthrough discoveries emerge from diverse minds working toward shared goals.\"}]}','Learn about CoReCe\'s vision, mission, and core values','2026-11-24 08:38:03'),(7,'activities','Our Activities','{\"hero\":{\"title\":\"Our Activities\",\"description\":\"Discover our events, initiatives, and activities at CoReCe.\",\"banner_image\":\"\"},\"upcoming_section\":{\"title\":\"Upcoming Events\",\"description\":\"Explore our upcoming events and activities.\"},\"gallery_section\":{\"title\":\"Activity Gallery\",\"description\":\"Explore moments captured from our events and activities.\",\"empty_state\":\"No activity photographs available yet.\",\"cta_label\":\"View Event\"}}','Explore events, activities, and moments from CoReCe.','2026-11-24 12:20:41');
/*!40000 ALTER TABLE `pages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `password_reset_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `idx_password_reset_token_hash` (`token_hash`),
  KEY `idx_password_reset_user_id` (`user_id`),
  CONSTRAINT `password_reset_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `posts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `title` varchar(500) NOT NULL,
  `content` longtext NOT NULL,
  `excerpt` text DEFAULT NULL,
  `image` longtext DEFAULT NULL,
  `category` varchar(100) DEFAULT 'General',
  `status` enum('published','draft') DEFAULT 'published',
  `author_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `author_id` (`author_id`),
  CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `researchers`
--

DROP TABLE IF EXISTS `researchers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `researchers` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `specialization` varchar(255) DEFAULT NULL,
  `image` longtext DEFAULT NULL,
  `about` longtext DEFAULT NULL,
  `education` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`education`)),
  `research_interests` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`research_interests`)),
  `cv_url` varchar(500) DEFAULT NULL,
  `cv_name` varchar(255) DEFAULT NULL,
  `publications` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`publications`)),
  `projects` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`projects`)),
  `contributions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`contributions`)),
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `researchers`
--

LOCK TABLES `researchers` WRITE;
/*!40000 ALTER TABLE `researchers` DISABLE KEYS */;
INSERT INTO `researchers` VALUES (1,'Arsenic','Senior Dev','AI Development','/uploads/1795512947376-738542509.png',NULL,NULL,'[]','/uploads/1795512962927-375582415-CORRECTED-20Aghenebit-20-20Siingnkah-20HND-20Project-20Report.docx','CORRECTED%20Aghenebit%20%20Siingnkah%20HND%20Project%20Report.docx','[]','[]','[]',0,'2026-11-24 09:36:06','2026-11-24 09:36:06');
/*!40000 ALTER TABLE `researchers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `team_members`
--

DROP TABLE IF EXISTS `team_members`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `team_members` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `initials` varchar(10) NOT NULL,
  `color` varchar(7) DEFAULT '#0ea5e9',
  `image` varchar(500) DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `team_members`
--

LOCK TABLES `team_members` WRITE;
/*!40000 ALTER TABLE `team_members` DISABLE KEYS */;
INSERT INTO `team_members` VALUES (1,'Dr. Elena Marchetti','Director, Fundamental Continuum Science','EM','#0ea5e9',NULL,1,'2026-11-24 08:38:03','2026-11-24 08:38:03'),(2,'Prof. Kai Nakamura','Head of Continuum Engineering','KN','#16a34a',NULL,2,'2026-11-24 08:38:03','2026-11-24 08:38:03'),(3,'Dr. Sofia Reyes','Lead, Computational Methods','SR','#7c3aed',NULL,3,'2026-11-24 08:38:03','2026-11-24 08:38:03'),(4,'Dr. Amir Hassan','Senior Research Fellow','AH','#ea580c',NULL,4,'2026-11-24 08:38:03','2026-11-24 08:38:03'),(5,'Dr. Elena Marchetti','Director, Fundamental Continuum Science','EM','#0ea5e9',NULL,1,'2026-11-24 08:48:21','2026-11-24 08:48:21'),(6,'Prof. Kai Nakamura','Head of Continuum Engineering','KN','#16a34a',NULL,2,'2026-11-24 08:48:21','2026-11-24 08:48:21'),(7,'Dr. Sofia Reyes','Lead, Computational Methods','SR','#7c3aed',NULL,3,'2026-11-24 08:48:21','2026-11-24 08:48:21'),(8,'Dr. Amir Hassan','Senior Research Fellow','AH','#ea580c',NULL,4,'2026-11-24 08:48:21','2026-11-24 08:48:21'),(9,'Dr. Elena Marchetti','Director, Fundamental Continuum Science','EM','#0ea5e9',NULL,1,'2026-11-24 10:43:50','2026-11-24 10:43:50'),(10,'Prof. Kai Nakamura','Head of Continuum Engineering','KN','#16a34a',NULL,2,'2026-11-24 10:43:50','2026-11-24 10:43:50'),(11,'Dr. Sofia Reyes','Lead, Computational Methods','SR','#7c3aed',NULL,3,'2026-11-24 10:43:50','2026-11-24 10:43:50'),(12,'Dr. Amir Hassan','Senior Research Fellow','AH','#ea580c',NULL,4,'2026-11-24 10:43:50','2026-11-24 10:43:50');
/*!40000 ALTER TABLE `team_members` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(255) DEFAULT 'Admin',
  `role` enum('super_admin','admin','editor') DEFAULT 'editor',
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (2,'arsenic@gmail.com','$2y$12$ZFl0FqJphQEzBncuxxm3EuSgWc6qicIAC0Dmkq4P8VgoHr2aqdmJe','Haggai Administrator','super_admin','{\"manage_staff\": true, \"manage_pages\": true, \"manage_team\": true, \"manage_researchers\": true, \"manage_messages\": true, \"manage_posts\": true, \"delete_posts\": true, \"upload_files\": true, \"manage_activities\": true}','2026-11-24 09:30:54','2026-11-25 09:10:01'),(3,'test@gmail.com','$2b$12$9Yev4JzYg.c7LmiCDj.qquXFdXBOP.hXCu3VOzhL2bdysQC8Kqj4O','testq','admin','{\"manage_staff\":true,\"manage_pages\":true,\"manage_team\":true,\"manage_researchers\":true,\"manage_messages\":true,\"manage_posts\":true,\"delete_posts\":true,\"upload_files\":true,\"manage_activities\":false}','2026-11-24 12:32:39','2026-11-24 12:32:39');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-25 10:53:07
