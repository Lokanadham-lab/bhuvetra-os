import csv, sys, os

def main():
    if len(sys.argv) < 3:
        print("Usage: python import_lgd_csv_to_sql.py <input.csv> <out_dir> [batch_size]")
        sys.exit(1)
    csv_path = sys.argv[1]
    out_dir = sys.argv[2]
    batch_size = int(sys.argv[3]) if len(sys.argv) > 3 else 500
    os.makedirs(out_dir, exist_ok=True)

    rows = []
    with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for r in reader:
            parent_id = (r.get("parent_id") or "").strip()
            parent_sql = "NULL" if not parent_id else str(int(parent_id))
            node_type = (r.get("node_type") or "sub_district").strip().replace("'", "''")
            lgd_code = (r.get("lgd_code") or "").strip().replace("'", "''")
            lgd_sql = "NULL" if not lgd_code else f"'{lgd_code}'"
            pincode = (r.get("pincode") or "").strip().replace("'", "''")
            pin_sql = "NULL" if not pincode else f"'{pincode}'"
            name_en = (r.get("name_en") or "").strip().replace("'", "''")
            if not name_en:
                continue
            rows.append(f"({parent_sql}, '{node_type}', {lgd_sql}, {pin_sql}, '{name_en}', true)")

    total_batches = (len(rows) + batch_size - 1) // batch_size if rows else 0
    for i in range(total_batches):
        chunk = rows[i*batch_size:(i+1)*batch_size]
        sql = (
            f"-- Batch {i+1}/{total_batches}\n"
            "INSERT INTO public.geo_nodes (parent_id, node_type, lgd_code, pincode, name_en, is_active)\nVALUES\n  "
            + ",\n  ".join(chunk)
            + "\nON CONFLICT (node_type, lgd_code) WHERE lgd_code IS NOT NULL DO NOTHING;\n"
        )
        out_file = os.path.join(out_dir, f"geo_nodes_batch_{i+1:03d}.sql")
        with open(out_file, "w", encoding="utf-8") as fo:
            fo.write(sql)

    print(f"Generated {total_batches} SQL batch file(s) from {len(rows)} row(s) in {out_dir}")

if __name__ == "__main__":
    main()
