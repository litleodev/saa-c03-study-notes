// Redshift, Athena & Glue — Amazon Redshift / Amazon Athena / AWS Glue. Schema: xem data/README.md
SAA.add("service", {
  "id": "analytics",
  "name": "Redshift, Athena & Glue",
  "fullName": "Amazon Redshift / Amazon Athena / AWS Glue",
  "priority": 2,
  "summary": "Các dịch vụ phân tích dữ liệu: data warehouse, truy vấn SQL trực tiếp trên S3 và ETL.",
  "sections": [
    {
      "title": "Data warehouse: Redshift",
      "items": [
        {
          "label": "Redshift",
          "list": [
            "Data warehouse (OLAP), lưu theo cột, kiến trúc <b>MPP</b> (xử lý song song quy mô lớn); dùng cho BI và báo cáo phức tạp.",
            "<b>Redshift Serverless</b>: giữ MPP, không cần quản lý cluster.",
            "Storage của Redshift không có storage class như S3 để chuyển dữ liệu nguội sang."
          ]
        },
        {
          "label": "Redshift COPY và UNLOAD",
          "list": [
            "<b>COPY</b> nạp dữ liệu từ S3 vào bảng Redshift (phải load xong mới query, khác Spectrum/Athena query tại chỗ).",
            "<b>UNLOAD</b> xuất kết quả query ra S3 (thường dạng Parquet), ví dụ để đưa dữ liệu nguội sang S3 rẻ rồi query bằng Athena."
          ]
        },
        {
          "label": "Redshift ML",
          "text": "analyst train và dùng model bằng lệnh SQL <b>CREATE MODEL</b>, SageMaker chạy bên dưới, không cần viết Python."
        }
      ]
    },
    {
      "title": "Query SQL tại chỗ trên S3: Athena và Redshift Spectrum",
      "items": [
        {
          "label": "Athena",
          "list": [
            "Serverless, chạy SQL trực tiếp trên dữ liệu S3, trả tiền theo lượng dữ liệu quét. Athena là query engine, không phải data warehouse.",
            "Dùng định dạng cột (<b>Parquet/ORC</b>), nén và partition để giảm chi phí scan; nén/columnar còn giảm dung lượng lưu trên S3 (CSV tốn nhất).",
            "Không query được object ở Glacier Flexible Retrieval/Deep Archive khi chưa restore."
          ]
        },
        {
          "type": "table",
          "label": "Athena vs Redshift Spectrum",
          "columns": ["Tiêu chí", "Athena", "Redshift Spectrum"],
          "rows": [
            ["Bản chất", "Query engine độc lập", "Tính năng của Redshift để truy vấn dữ liệu trên S3"],
            ["Hạ tầng", "Hoàn toàn serverless", "Cần có Redshift cluster/Serverless để chạy"]
          ]
        }
      ]
    },
    {
      "title": "ETL, catalog và data lake",
      "items": [
        {
          "label": "Glue",
          "list": [
            "ETL serverless. Glue ETL chủ yếu chạy batch, không làm replicate liên tục (CDC) từ database như DMS.",
            "<b>Glue Data Catalog</b> lưu metadata (schema) cho Athena, Redshift Spectrum, EMR.",
            "Glue Crawler tự phát hiện schema."
          ]
        },
        {
          "type": "table",
          "label": "Chuẩn bị và chuyển dữ liệu",
          "columns": ["Công cụ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Glue DataBrew", "Giao diện trực quan để làm sạch, chuẩn hóa dữ liệu <b>không cần code</b>. Các bước lưu thành <b>recipe</b> để dùng lại, chia sẻ; có sẵn <b>data profiling</b> (thống kê cột, null, outlier).", "Data analyst, người dùng business cần chuẩn bị dữ liệu.", "Không viết code. Athena vẫn cần SQL."],
            ["Glue Studio", "Giao diện kéo thả để dựng Glue ETL job, bên dưới sinh code Spark.", "Data engineer dựng pipeline ETL.", "Low-code, không có profiling hay recipe."],
            ["AppFlow", "Chuyển dữ liệu giữa SaaS (Salesforce, Zendesk, ServiceNow...) và AWS (S3, Redshift).", "Lấy dữ liệu từ ứng dụng SaaS.", "Không dùng để transform dữ liệu đã có trên S3."]
          ]
        },
        {"label": "EMR", "text": "cluster Hadoop/Spark được quản lý cho xử lý big data."},
        {"label": "Lake Formation", "text": "xây data lake trên S3 với phân quyền chi tiết."}
      ]
    },
    {
      "title": "Tìm kiếm và dashboard: OpenSearch, QuickSight",
      "items": [
        {
          "label": "OpenSearch",
          "text": "tìm kiếm full-text và phân tích log. Không hợp ghi/cập nhật tần suất rất cao cần độ trễ dưới mili giây (index cần refresh); khi đó dùng ElastiCache for Redis."
        },
        {
          "label": "QuickSight",
          "text": "dashboard BI, đọc từ Athena, Redshift, RDS, S3, <b>OpenSearch</b>...; <b>không</b> nhận Kinesis Data Streams làm source, không phân tích stream real-time."
        }
      ]
    }
  ],
  "tips": [
    {"q": "Data warehouse cho báo cáo BI phức tạp trên dữ liệu lớn", "a": "<b>Redshift</b>."},
    {"q": "Đề có “MPP”, “data warehouse”, “serverless”, analyst muốn train ML bằng SQL", "a": "<b>Glue + Redshift Serverless + Redshift ML</b>. Loại Athena, RDS/Aurora."},
    {"q": "Dữ liệu Redshift thành nguội sau 30 ngày nhưng vẫn cần query SQL <b>ngay</b>, rẻ nhất", "a": "<b>UNLOAD sang S3 Standard-IA + Athena</b>. Loại “chuyển storage Redshift sang S3 IA”, thêm cluster Redshift nhỏ, Glacier Deep Archive."},
    {"q": "Query SQL ad-hoc (log...) trên S3, <b>serverless</b>, không quản lý hạ tầng", "a": "<b>Athena</b>. Loại Redshift Spectrum."},
    {"q": "Chỉ cần khám phá, query ad hoc dữ liệu trên S3, ít vận hành nhất", "a": "<b>Glue Crawler + Athena</b>. Loại Glue ETL job, EMR + Hive, Redshift COPY."},
    {"q": "Giảm chi phí Athena", "a": "<b>Parquet/ORC, nén, partition</b>."},
    {"q": "Chuyển CSV sang Parquet", "a": "<b>Glue ETL job</b>."},
    {"q": "Giảm cả chi phí lưu S3 lẫn chi phí scan Athena", "a": "Glue ghi output <b>Parquet + Snappy/GZIP</b>. CSV tốn nhất."},
    {"q": "Analyst làm sạch, chuẩn hóa dữ liệu không viết code, có profiling, chia sẻ các bước transform", "a": "<b>Glue DataBrew</b>."},
    {"q": "Lấy dữ liệu từ Salesforce hoặc SaaS khác về S3/Redshift", "a": "<b>AppFlow</b>."},
    {"q": "Tìm kiếm full-text", "a": "<b>OpenSearch</b>. Loại Redshift (yếu về full-text), DynamoDB (không có full-text), Athena (không phải search engine độ trễ thấp)."},
    {"q": "Ingest streaming + <b>tìm kiếm real-time</b> + dashboard", "a": "<b>Kinesis Data Streams → OpenSearch Service → QuickSight</b> (hoặc OpenSearch Dashboards). Loại Redshift, Athena, DynamoDB, CloudWatch dashboard."}
  ],
  "compare": [
    {"name": "RDS", "diff": "OLTP (giao dịch), không tối ưu cho phân tích dữ liệu lớn."},
    {"name": "Athena vs QuickSight", "diff": "Athena = chạy SQL ad-hoc trên S3. QuickSight = vẽ dashboard BI từ nguồn có sẵn (thường lấy dữ liệu qua Athena), không phải công cụ query SQL."}
  ]
});
