-- =====================================================================
-- BhuVetra OS v53 — Supabase public.geo_nodes Seed Script (36 States/UTs)
-- =====================================================================
ALTER TABLE public.geo_nodes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read geo_nodes" ON public.geo_nodes;
CREATE POLICY "Public read geo_nodes"
  ON public.geo_nodes FOR SELECT TO anon, authenticated
  USING (is_active = true);

INSERT INTO public.geo_nodes (id, parent_id, node_type, lgd_code, name_en, is_active) VALUES
  (1,  NULL, 'state', '28', 'Andhra Pradesh', true),
  (2,  NULL, 'state', '12', 'Arunachal Pradesh', true),
  (3,  NULL, 'state', '18', 'Assam', true),
  (4,  NULL, 'state', '10', 'Bihar', true),
  (5,  NULL, 'state', '22', 'Chhattisgarh', true),
  (6,  NULL, 'state', '30', 'Goa', true),
  (7,  NULL, 'state', '24', 'Gujarat', true),
  (8,  NULL, 'state', '06', 'Haryana', true),
  (9,  NULL, 'state', '02', 'Himachal Pradesh', true),
  (10, NULL, 'state', '20', 'Jharkhand', true),
  (11, NULL, 'state', '29', 'Karnataka', true),
  (12, NULL, 'state', '32', 'Kerala', true),
  (13, NULL, 'state', '23', 'Madhya Pradesh', true),
  (14, NULL, 'state', '27', 'Maharashtra', true),
  (15, NULL, 'state', '14', 'Manipur', true),
  (16, NULL, 'state', '17', 'Meghalaya', true),
  (17, NULL, 'state', '15', 'Mizoram', true),
  (18, NULL, 'state', '13', 'Nagaland', true),
  (19, NULL, 'state', '21', 'Odisha', true),
  (20, NULL, 'state', '03', 'Punjab', true),
  (21, NULL, 'state', '08', 'Rajasthan', true),
  (22, NULL, 'state', '11', 'Sikkim', true),
  (23, NULL, 'state', '33', 'Tamil Nadu', true),
  (24, NULL, 'state', '36', 'Telangana', true),
  (25, NULL, 'state', '16', 'Tripura', true),
  (26, NULL, 'state', '09', 'Uttar Pradesh', true),
  (27, NULL, 'state', '05', 'Uttarakhand', true),
  (28, NULL, 'state', '19', 'West Bengal', true),
  (29, NULL, 'ut',    '35', 'Andaman and Nicobar Islands', true),
  (30, NULL, 'ut',    '04', 'Chandigarh', true),
  (31, NULL, 'ut',    '38', 'Dadra and Nagar Haveli and Daman and Diu', true),
  (32, NULL, 'ut',    '07', 'Delhi (NCT)', true),
  (33, NULL, 'ut',    '01', 'Jammu and Kashmir', true),
  (34, NULL, 'ut',    '37', 'Ladakh', true),
  (35, NULL, 'ut',    '31', 'Lakshadweep', true),
  (36, NULL, 'ut',    '34', 'Puducherry', true)
ON CONFLICT (id) DO NOTHING;

-- Sample AP & TS Districts
INSERT INTO public.geo_nodes (id, parent_id, node_type, lgd_code, name_en, is_active) VALUES
  (101, 1,  'district', '544', 'Visakhapatnam', true),
  (102, 1,  'district', '542', 'Srikakulam', true),
  (103, 1,  'district', '543', 'Vizianagaram', true),
  (104, 1,  'district', '547', 'Krishna', true),
  (105, 1,  'district', '548', 'Guntur', true),
  (201, 24, 'district', '532', 'Hyderabad', true),
  (202, 24, 'district', '536', 'Rangareddy', true)
ON CONFLICT (id) DO NOTHING;

-- Sample Sub-Districts / Mandals
INSERT INTO public.geo_nodes (id, parent_id, node_type, lgd_code, name_en, is_active) VALUES
  (1001, 101, 'sub_district', '5821', 'Gajuwaka', true),
  (1002, 101, 'sub_district', '5818', 'Pendurthi', true),
  (1003, 102, 'sub_district', '5794', 'Saravakota', true),
  (1004, 102, 'sub_district', '5791', 'Pathapatnam', true),
  (1005, 102, 'sub_district', '5798', 'Tekkali', true)
ON CONFLICT (id) DO NOTHING;

-- Sample Revenue Villages / Localities
INSERT INTO public.geo_nodes (id, parent_id, node_type, lgd_code, pincode, name_en, is_active) VALUES
  (9001, 1001, 'locality',        NULL, '530026', 'Autonagar', true),
  (9002, 1001, 'locality',        NULL, '530046', 'Kurmannapalem', true),
  (9003, 1003, 'revenue_village', NULL, '532426', 'Vandrai', true),
  (9004, 1003, 'revenue_village', NULL, '532426', 'Saravakota', true),
  (9005, 1004, 'revenue_village', NULL, '532425', 'Temburu', true)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('public.geo_nodes', 'id'), COALESCE((SELECT max(id) FROM public.geo_nodes), 1), true);
