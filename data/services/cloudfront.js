// CloudFront & Global Accelerator — Amazon CloudFront / AWS Global Accelerator. Schema: xem data/README.md
SAA.add("service", {
  "id": "cloudfront",
  "name": "CloudFront & Global Accelerator",
  "fullName": "Amazon CloudFront / AWS Global Accelerator",
  "priority": 3,
  "summary": "Tăng tốc cho người dùng toàn cầu qua mạng edge của AWS: CloudFront cache nội dung; Global Accelerator tối ưu đường đi mạng.",
  "sections": [
    {
      "title": "CloudFront: origin, cache và chi phí",
      "items": [
        {
          "label": "CloudFront",
          "text": "CDN cache nội dung tại edge location. Origin là S3, ALB, EC2, hoặc HTTP server bất kỳ. Chỉ phục vụ <b>HTTP/HTTPS</b> (kèm WebSocket), <b>không hỗ trợ UDP</b> hay TCP thuần."
        },
        {
          "label": "Nhiều origin trong một distribution",
          "text": "dùng <b>cache behavior</b> theo path pattern (ví dụ /static/* → S3, /api/* → ALB) để gửi request tới origin phù hợp. <b>Price class</b> chỉ giới hạn nhóm edge location để giảm chi phí, không dùng để chọn origin."
        },
        {
          "label": "Cache policy",
          "list": [
            "Quyết định cache key và TTL. Managed policy hay gặp: <b>CachingOptimized</b> (cho nội dung tĩnh) và <b>CachingDisabled</b> (không cache, cho API/nội dung dynamic).",
            "Nội dung dynamic hoặc cá nhân hóa thì cache hầu như miss, nên cache của CloudFront không giúp giảm độ trễ đáng kể."
          ]
        },
        {
          "label": "Origin failover",
          "text": "tạo <b>origin group</b> gồm primary và secondary origin; primary lỗi hoặc trả về status code đã cấu hình (500, 503, 404...) thì CloudFront tự chuyển sang secondary. <b>Geo restriction</b> chỉ chặn theo quốc gia, không liên quan HA."
        },
        {
          "label": "Chi phí",
          "text": "data transfer từ origin AWS (S3, ALB, EC2) sang CloudFront <b>miễn phí</b>; chỉ trả phí data transfer từ CloudFront ra internet và phí request. DTO qua CloudFront thường rẻ hơn serve thẳng từ S3, cache còn giảm request vào S3."
        }
      ]
    },
    {
      "title": "Origin S3 và nội dung riêng tư",
      "items": [
        {
          "label": "Origin Access Control (OAC)",
          "text": "bảo vệ origin S3 bằng <b>Origin Access Control (OAC)</b>. <b>OAI</b> (Origin Access Identity) là cách cũ cùng mục đích; OAC được khuyến nghị vì hỗ trợ SSE-KMS, mọi region và PUT/POST. Đề cũ ghi OAI thì coi như tương đương OAC."
        },
        {
          "label": "S3 website endpoint làm origin",
          "text": "chỉ GET/HEAD, chỉ HTTP, bucket phải public, <b>không dùng được OAC</b>. Muốn upload qua CloudFront hoặc giữ bucket private → <b>S3 REST endpoint + OAC</b>."
        },
        {
          "type": "table",
          "label": "Nội dung riêng tư",
          "note": "Chỉ người được ứng dụng cấp quyền mới xem được, có thời hạn.",
          "columns": ["Cách", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Signed URL", "Quyền truy cập nằm trong chính URL.", "Cho tải <b>một file</b>, hoặc client không hỗ trợ cookie.", "Mỗi file một URL."],
            ["Signed Cookies", "Quyền truy cập nằm trong cookie, URL giữ nguyên.", "Cho xem <b>nhiều file</b>: cả khu vực thành viên, video HLS gồm nhiều đoạn.", "Không phải đổi URL hiện có."],
            ["S3 Pre-signed URL", "URL do S3 ký, truy cập thẳng vào bucket.", "Upload/download tạm thời, không cần CDN.", "<b>Không đi qua CloudFront</b>: không có cache. Bucket chỉ cho phép CloudFront (OAC) thì dùng Signed URL/Cookies."]
          ]
        }
      ]
    },
    {
      "title": "Chặn truy cập theo IP và quốc gia",
      "items": [
        {
          "label": "Security Group, NACL và WAF",
          "list": [
            "Security Group và NACL <b>không gắn được</b> vào CloudFront (SG gắn ENI, NACL gắn subnet, CloudFront chạy ở edge).",
            "Giới hạn IP xem nội dung → <b>WAF web ACL</b> (IP set) gắn vào CloudFront.",
            "Khi có CloudFront đứng trước, origin chỉ thấy <b>IP nguồn của CloudFront</b> (IP client nằm trong header <b>X-Forwarded-For</b>), nên NACL/SG ở origin không chặn được theo IP client."
          ]
        },
        {
          "label": "Geo restriction",
          "text": "chặn hoặc cho phép theo quốc gia. CloudFront tích hợp WAF và Shield."
        }
      ]
    },
    {
      "title": "Xử lý tại edge",
      "items": [
        {
          "type": "table",
          "label": "Chạy code tại edge",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["CloudFront Functions", "JavaScript, chạy dưới 1 mili giây, chịu được hàng triệu request/giây. Chỉ chạy ở viewer request/response.", "Sửa header, redirect, viết lại URL, kiểm tra token đơn giản.", "Rẻ hơn. Không đọc được body, không gọi tự do ra dịch vụ bên ngoài."],
            ["Lambda@Edge", "Node.js hoặc Python, chạy lâu hơn (tính bằng giây). Chạy ở cả viewer và <b>origin</b> request/response.", "Gọi dịch vụ khác (DynamoDB, API), đọc body, đổi kích thước ảnh, chọn origin theo logic phức tạp.", "Mạnh hơn nhưng đắt và chậm hơn. Chạy được ở bước origin, tức là chỉ khi cache miss."]
          ]
        },
        {
          "label": "Field-level encryption",
          "text": "CloudFront mã hóa tối đa <b>10 field</b> cụ thể trong POST request ngay tại edge bằng <b>public key</b> bạn cung cấp; dữ liệu được mã hóa suốt cả stack, chỉ ứng dụng có private key mới giải mã được."
        }
      ]
    },
    {
      "title": "Global Accelerator",
      "items": [
        {
          "label": "Global Accelerator",
          "list": [
            "2 <b>IP anycast tĩnh</b>, đưa traffic vào mạng AWS sớm nhất; hỗ trợ TCP/UDP; failover giữa các region rất nhanh; không cache.",
            "Mỗi region là một <b>endpoint group</b>; endpoint có thể là ALB, NLB, EC2 hoặc Elastic IP.",
            "Không tăng tốc được S3 (dùng S3 Transfer Acceleration)."
          ]
        },
        {
          "label": "Traffic dial và endpoint weight",
          "text": "<b>Global Accelerator traffic dial</b> (% traffic vào từng endpoint group/region) và <b>endpoint weight</b> (tỷ lệ trong group): thay đổi có hiệu lực trong vài giây, không phụ thuộc DNS cache → blue/green hoặc canary toàn cầu."
        },
        {
          "label": "Khác Route 53 latency-based",
          "text": "Route 53 chỉ chọn region qua DNS, traffic vẫn đi internet công cộng tới endpoint; Global Accelerator đưa traffic vào mạng AWS ngay từ edge, có lợi cả với API dynamic không cache được."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Nội dung tĩnh/động cho người dùng toàn cầu, giảm tải origin",
      "a": "<b>CloudFront</b>."
    },
    {
      "q": "Static asset cho người dùng toàn cầu, phí DTO của S3 cao, không muốn provision hạ tầng",
      "a": "<b>CloudFront + S3</b>."
    },
    {
      "q": "Static từ S3 + dynamic từ ALB trong một distribution",
      "a": "nhiều origin + <b>cache behavior</b> theo path. Loại chọn origin theo price class."
    },
    {
      "q": "Web nhiều tầng (ALB + ASG + Aurora) cần chịu lượng đọc tăng đột biến",
      "a": "<b>CloudFront trước ALB</b> + <b>Aurora Replica</b>. Loại Global Accelerator, Shield, Direct Connect."
    },
    {
      "q": "CloudFront cần HA/failover cho origin",
      "a": "<b>origin group</b>. Loại geo restriction."
    },
    {
      "q": "Upload vào S3 qua CloudFront bằng custom domain HTTPS",
      "a": "chứng chỉ ACM ở <b>us-east-1</b> + <b>OAC</b>. Loại ACM ở region của bucket, S3 website endpoint, signed URL."
    },
    {"q": "Video trả phí chỉ cho người dùng đăng nhập", "a": "<b>Signed URL/Cookies</b>."},
    {"q": "Cấp quyền xem nhiều file riêng tư mà không đổi URL", "a": "<b>Signed Cookies</b>."},
    {
      "q": "Chỉ cho một dải IP xem nội dung S3 qua CloudFront",
      "a": "<b>WAF web ACL (IP set)</b> trên CloudFront + <b>OAC</b>. Loại NACL/SG gắn vào CloudFront, WAF gắn vào S3."
    },
    {
      "q": "Chặn một số quốc gia, app <b>đã đi qua CloudFront</b>",
      "a": "<b>CloudFront geo restriction</b> (hoặc WAF trên CloudFront). Chỉ có ALB → <b>WAF geo match</b> trên ALB."
    },
    {
      "q": "Sửa header hoặc redirect cho lượng request rất lớn, chi phí thấp nhất",
      "a": "<b>CloudFront Functions</b>."
    },
    {
      "q": "Bảo vệ dữ liệu nhạy cảm (số thẻ, PII) trong form ngay từ edge",
      "a": "<b>field-level encryption</b>. Loại “KMS encryption cho từng field”."
    },
    {
      "q": "TCP/UDP (game, VoIP, live real-time) toàn cầu hoặc cần IP tĩnh cho whitelist",
      "a": "<b>Global Accelerator</b>. Đề có <b>UDP</b> → không phải CloudFront."
    },
    {
      "q": "Quá nhiều ALB ở nhiều region, firewall phải whitelist quá nhiều IP",
      "a": "<b>Global Accelerator</b>. Loại gắn EIP cho ALB, gắn EIP cho ASG, NLB + EIP trước ALB."
    },
    {
      "q": "App toàn cầu sau NLB ở nhiều region, giữ hạ tầng, giảm latency",
      "a": "<b>Global Accelerator</b>. Loại Route 53 latency-based, CloudFront, cross-zone load balancing."
    },
    {
      "q": "API HTTPS <b>dynamic</b> (không cache được) ở một Region, user nơi khác bị chậm, không muốn migrate",
      "a": "<b>Global Accelerator</b>. Loại CloudFront + CachingOptimized, Route 53 latency-based."
    },
    {
      "q": "Blue/green toàn cầu khi client mobile cache DNS lâu",
      "a": "<b>Global Accelerator</b> (traffic dial + endpoint weight)."
    }
  ],
  "compare": [
    {
      "name": "CloudFront vs Global Accelerator",
      "diff": "CloudFront: HTTP, có cache. Global Accelerator: TCP/UDP, không cache, IP tĩnh, failover nhanh."
    }
  ]
});
