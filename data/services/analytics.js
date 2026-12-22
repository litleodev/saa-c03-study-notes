// Redshift, Athena & Glue — Amazon Redshift / Amazon Athena / AWS Glue. Schema: xem data/README.md
SAA.add("service", {
  "id": "analytics",
  "name": "Redshift, Athena & Glue",
  "fullName": "Amazon Redshift / Amazon Athena / AWS Glue",
  "priority": 2,
  "summary": "Nhóm dịch vụ phân tích dữ liệu của AWS: Redshift là data warehouse, Athena chạy SQL trực tiếp trên file ở S3, Glue làm ETL và giữ catalog. Đi kèm là các dịch vụ xử lý big data, tìm kiếm và dashboard (EMR, Lake Formation, OpenSearch, QuickSight).",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "OLTP và OLAP",
          "text": "Hai kiểu tải của database, khác nhau ở mục đích: phục vụ giao dịch hằng ngày hay phục vụ phân tích.",
          "children": [
            {
              "label": "OLTP (Online Transaction Processing)",
              "text": "Kiểu tải <b>xử lý giao dịch</b>: rất nhiều thao tác nhỏ, nhanh, mỗi thao tác đọc hoặc ghi vài dòng (đặt hàng, chuyển tiền, đăng nhập). RDS và Aurora là database OLTP, không tối ưu cho phân tích dữ liệu lớn."
            },
            {
              "label": "OLAP (Online Analytical Processing)",
              "text": "Kiểu tải <b>phân tích</b>: ít câu truy vấn nhưng mỗi câu quét và tổng hợp trên rất nhiều dòng (doanh thu theo tháng, theo vùng). OLAP phục vụ BI (Business Intelligence, phân tích dữ liệu để ra quyết định kinh doanh) và báo cáo. Redshift là database OLAP."
            },
            {
              "type": "table",
              "label": "So sánh OLTP và OLAP",
              "columns": ["Tiêu chí", "OLTP", "OLAP"],
              "rows": [
                ["Mục đích", "Xử lý giao dịch hằng ngày của ứng dụng", "Phân tích, báo cáo, BI"],
                ["Kiểu truy vấn", "Nhiều thao tác nhỏ, mỗi thao tác đụng vài dòng", "Ít truy vấn, mỗi truy vấn quét và tổng hợp rất nhiều dòng"],
                ["Cách lưu thường dùng", "Theo hàng", "Theo cột"],
                ["Dịch vụ AWS", "RDS, Aurora", "Redshift"]
              ]
            }
          ]
        },
        {
          "label": "Data warehouse và data lake",
          "text": "Hai kiểu kho dữ liệu tập trung phục vụ phân tích.",
          "children": [
            {
              "label": "Data warehouse",
              "text": "Một <b>database tập trung dành cho phân tích</b>: dữ liệu từ nhiều hệ thống nguồn được làm sạch, đưa về cấu trúc bảng rồi nạp vào, sau đó truy vấn bằng SQL. Dữ liệu phải nạp vào warehouse xong mới truy vấn được. Trên AWS, data warehouse là Redshift."
            },
            {
              "label": "Data lake",
              "text": "Một <b>kho lưu dữ liệu thô ở mọi định dạng</b> (CSV, JSON, Parquet, log, ảnh...) tại một nơi, thường là S3. Dữ liệu được giữ nguyên dạng gốc, và schema chỉ được áp vào lúc truy vấn. Trên AWS, data lake thường là S3 kết hợp Glue Data Catalog, truy vấn bằng Athena."
            }
          ]
        },
        {
          "label": "ETL",
          "text": "Viết tắt của <b>Extract, Transform, Load</b>: quy trình lấy dữ liệu từ nguồn (extract), biến đổi nó như làm sạch, đổi định dạng, gộp bảng (transform), rồi nạp vào nơi đích như data warehouse hoặc data lake (load). Trên AWS, dịch vụ ETL là Glue."
        },
        {
          "label": "Định dạng lưu dữ liệu phân tích",
          "text": "Cách tổ chức file dữ liệu trên S3 quyết định một câu truy vấn phải đọc bao nhiêu dữ liệu, tức quyết định cả tốc độ lẫn chi phí.",
          "children": [
            {
              "label": "Lưu theo hàng (row-based)",
              "text": "Cách lưu <b>toàn bộ các cột của một dòng nằm liền nhau</b>, như file CSV. Muốn đọc một cột vẫn phải đọc cả dòng. CSV là định dạng tốn dung lượng và tốn chi phí quét nhất."
            },
            {
              "label": "Lưu theo cột (columnar)",
              "text": "Cách lưu <b>giá trị của từng cột nằm liền nhau</b>. Câu truy vấn chỉ cần vài cột thì chỉ đọc đúng các cột đó, và dữ liệu cùng cột giống nhau nên nén rất tốt. <b>Parquet</b> và <b>ORC</b> là hai định dạng file columnar; Redshift cũng lưu theo cột."
            },
            {
              "label": "Nén",
              "text": "Việc <b>giảm kích thước file</b> bằng thuật toán nén như Snappy hoặc GZIP. File nén vừa giảm dung lượng lưu trên S3, vừa giảm lượng dữ liệu phải quét khi truy vấn."
            },
            {
              "label": "Partition",
              "text": "Cách <b>chia dữ liệu vào các thư mục (prefix) theo giá trị của một cột</b>, ví dụ theo ngày: .../year=2025/month=06/. Câu truy vấn lọc theo cột đó chỉ đọc các thư mục liên quan, bỏ qua phần còn lại."
            }
          ]
        }
      ]
    },
    {
      "title": "Redshift",
      "items": [
        {
          "label": "Redshift",
          "text": "Dịch vụ <b>data warehouse</b> (OLAP) của AWS: lưu dữ liệu theo cột, truy vấn bằng SQL, dùng cho BI và báo cáo phức tạp trên dữ liệu lớn.",
          "list": [
            "Storage của Redshift không có storage class như S3 để chuyển dữ liệu nguội (ít truy cập) sang lớp rẻ hơn."
          ],
          "children": [
            {
              "label": "MPP (Massively Parallel Processing)",
              "text": "Kiến trúc <b>xử lý song song quy mô lớn</b>: một câu truy vấn được chia nhỏ cho nhiều node cùng chạy rồi gộp kết quả. Đây là kiến trúc của Redshift."
            },
            {
              "label": "Redshift Serverless",
              "text": "Phiên bản Redshift <b>không cần quản lý cluster</b>: AWS tự cấp và co giãn năng lực tính toán, vẫn giữ kiến trúc MPP."
            }
          ]
        },
        {
          "label": "COPY và UNLOAD",
          "text": "Hai lệnh SQL của Redshift để chuyển dữ liệu giữa Redshift và S3.",
          "children": [
            {
              "label": "COPY",
              "text": "Lệnh <b>nạp dữ liệu từ S3 vào bảng Redshift</b>. Dữ liệu phải load xong mới query được, khác với Redshift Spectrum và Athena là query tại chỗ trên S3."
            },
            {
              "label": "UNLOAD",
              "text": "Lệnh <b>xuất kết quả query từ Redshift ra S3</b>, thường ở dạng Parquet. Ví dụ dùng UNLOAD để đưa dữ liệu nguội sang S3 cho rẻ, rồi query phần đó bằng Athena."
            }
          ]
        },
        {
          "label": "Redshift Spectrum",
          "text": "Tính năng của Redshift cho phép <b>truy vấn dữ liệu nằm trên S3 mà không cần nạp vào Redshift</b>. Spectrum không chạy độc lập: phải có Redshift cluster hoặc Redshift Serverless để chạy."
        },
        {
          "label": "Redshift ML",
          "text": "Tính năng cho phép <b>train và dùng model machine learning bằng SQL</b>: analyst viết lệnh <b>CREATE MODEL</b>, SageMaker (dịch vụ machine learning của AWS) chạy bên dưới, không cần viết Python."
        }
      ]
    },
    {
      "title": "Truy vấn SQL tại chỗ trên S3",
      "items": [
        {
          "label": "Athena",
          "text": "Dịch vụ <b>serverless chạy SQL trực tiếp trên dữ liệu ở S3</b>, không cần nạp dữ liệu vào đâu và không có hạ tầng để quản lý. Athena là query engine (bộ máy thực thi truy vấn), không phải data warehouse.",
          "list": [
            "Trả tiền theo <b>lượng dữ liệu quét</b> của mỗi câu truy vấn.",
            "Dùng định dạng cột (<b>Parquet/ORC</b>), nén và partition thì giảm lượng dữ liệu quét, tức giảm chi phí. Nén và columnar còn giảm dung lượng lưu trên S3 (CSV tốn nhất).",
            "Không query được object ở Glacier Flexible Retrieval/Deep Archive khi chưa restore.",
            "Athena lấy schema của dữ liệu từ Glue Data Catalog."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Athena và Redshift Spectrum",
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
          "text": "Dịch vụ <b>ETL serverless</b> của AWS, kèm một catalog lưu metadata của dữ liệu.",
          "children": [
            {
              "label": "Glue ETL job",
              "text": "Một <b>chương trình biến đổi dữ liệu chạy trên Glue</b> (bên dưới là Spark), ví dụ đọc CSV rồi ghi ra Parquet. Glue ETL chủ yếu chạy batch (theo lô, theo lịch), không làm replicate liên tục kiểu CDC (Change Data Capture, bắt từng thay đổi của database nguồn) như DMS."
            },
            {
              "label": "Glue Data Catalog",
              "text": "Kho <b>lưu metadata</b> của dữ liệu: tên bảng, schema (các cột và kiểu dữ liệu), vị trí file trên S3. Athena, Redshift Spectrum và EMR dùng chung catalog này để biết dữ liệu trên S3 có cấu trúc thế nào."
            },
            {
              "label": "Glue Crawler",
              "text": "Công cụ <b>tự quét nguồn dữ liệu để phát hiện schema</b> rồi tạo bảng trong Glue Data Catalog."
            },
            {
              "label": "Glue Studio",
              "text": "Giao diện <b>kéo thả để dựng Glue ETL job</b>, bên dưới sinh code Spark. Glue Studio là công cụ low-code dành cho data engineer dựng pipeline ETL; không có profiling hay recipe."
            },
            {
              "label": "Glue DataBrew",
              "text": "Giao diện trực quan để <b>làm sạch và chuẩn hóa dữ liệu mà không cần code</b>, dành cho data analyst và người dùng business cần chuẩn bị dữ liệu.",
              "list": [
                "Các bước biến đổi lưu thành <b>recipe</b> để dùng lại và chia sẻ.",
                "Có sẵn <b>data profiling</b> (thống kê cột, giá trị null, outlier).",
                "Không phải viết code, trong khi Athena vẫn cần SQL."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Glue DataBrew và Glue Studio",
              "columns": ["Tiêu chí", "Glue DataBrew", "Glue Studio"],
              "rows": [
                ["Bản chất", "Giao diện trực quan để làm sạch, chuẩn hóa dữ liệu", "Giao diện kéo thả để dựng Glue ETL job, bên dưới sinh code Spark"],
                ["Mức độ code", "<b>Không cần code</b>", "Low-code"],
                ["Người dùng", "Data analyst, người dùng business", "Data engineer dựng pipeline ETL"],
                ["Recipe và data profiling", "Có", "Không"]
              ]
            }
          ]
        },
        {
          "label": "AppFlow",
          "text": "Dịch vụ <b>chuyển dữ liệu giữa ứng dụng SaaS và AWS</b>: lấy dữ liệu từ Salesforce, Zendesk, ServiceNow... về S3 hoặc Redshift. AppFlow không dùng để transform dữ liệu đã có sẵn trên S3."
        },
        {
          "label": "EMR",
          "text": "Dịch vụ cung cấp <b>cluster Hadoop/Spark được quản lý</b> (hai framework mã nguồn mở xử lý dữ liệu phân tán) cho xử lý big data."
        },
        {
          "label": "Lake Formation",
          "text": "Dịch vụ giúp <b>xây và quản trị data lake trên S3</b>, với phân quyền chi tiết trên dữ liệu trong data lake."
        },
        {
          "label": "Data Pipeline",
          "text": "Dịch vụ <b>điều phối việc di chuyển và xử lý dữ liệu theo lịch</b> giữa các dịch vụ AWS và on-premises, ví dụ copy dữ liệu DynamoDB sang S3 mỗi ngày.",
          "list": [
            "AWS đã <b>ngừng nhận khách hàng mới</b>; workload mới dùng Glue, Step Functions hoặc MWAA (Managed Workflows for Apache Airflow). Trong đề có thể còn gặp như một đáp án."
          ]
        },
        {
          "label": "Data Exchange",
          "text": "Dịch vụ để <b>tìm, đăng ký và dùng dữ liệu của bên thứ ba</b> (dữ liệu tài chính, thời tiết, y tế...) ngay trên AWS. Dữ liệu được đưa thẳng vào S3, hoặc truy cập qua API hay Redshift data share; bên cung cấp cũng dùng nó để bán dữ liệu."
        }
      ]
    },
    {
      "title": "Tìm kiếm và dashboard",
      "items": [
        {
          "label": "OpenSearch",
          "text": "Dịch vụ <b>search engine</b> được quản lý, dùng cho tìm kiếm full-text (tìm theo từ ngữ trong nội dung văn bản) và phân tích log. Đi kèm là OpenSearch Dashboards để trực quan hóa dữ liệu.",
          "list": [
            "Dữ liệu ghi vào phải chờ index refresh mới tìm thấy, nên OpenSearch không hợp với tải ghi/cập nhật tần suất rất cao cần độ trễ dưới mili giây."
          ]
        },
        {
          "label": "QuickSight",
          "text": "Dịch vụ <b>dashboard BI</b>: vẽ biểu đồ và báo cáo từ nguồn dữ liệu có sẵn.",
          "list": [
            "Đọc từ Athena, Redshift, RDS, S3, <b>OpenSearch</b>...",
            "<b>Không</b> nhận Kinesis Data Streams làm source, không phân tích stream real-time."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Cần mua bộ dữ liệu của bên thứ ba và tự động nhận bản cập nhật vào S3",
      "a": "<b>Data Exchange</b>."
    },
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
    {"q": "Ingest streaming + <b>tìm kiếm real-time</b> + dashboard", "a": "<b>Kinesis Data Streams → OpenSearch Service → QuickSight</b> (hoặc OpenSearch Dashboards). Loại Redshift, Athena, DynamoDB, CloudWatch dashboard."},
    {"q": "Ghi/cập nhật tần suất rất cao, cần độ trễ dưới mili giây", "a": "<b>ElastiCache for Redis</b>. Loại OpenSearch (index cần refresh)."}
  ],
  "compare": [
    {"name": "RDS", "diff": "OLTP (giao dịch), không tối ưu cho phân tích dữ liệu lớn."},
    {"name": "Athena vs QuickSight", "diff": "Athena = chạy SQL ad-hoc trên S3. QuickSight = vẽ dashboard BI từ nguồn có sẵn (thường lấy dữ liệu qua Athena), không phải công cụ query SQL."}
  ]
});
