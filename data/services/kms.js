// KMS, CloudHSM & Secrets — AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM. Schema: xem data/README.md
SAA.add("service", {
  "id": "kms",
  "name": "KMS, CloudHSM & Secrets",
  "fullName": "AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM",
  "priority": 3,
  "summary": "Quản lý khóa mã hóa, secret và chứng chỉ SSL/TLS.",
  "sections": [
    {
      "title": "KMS: loại key và cách mã hóa",
      "items": [
        {
          "label": "KMS",
          "text": "tạo và quản lý key mã hóa, tích hợp với hầu hết dịch vụ AWS. Key không rời khỏi KMS ở dạng chưa mã hóa; ứng dụng gọi API để mã hóa/giải mã."
        },
        {
          "type": "table",
          "label": "Loại KMS key",
          "note": "Điểm khác nhau chính: bạn kiểm soát được bao nhiêu.",
          "columns": ["Loại", "Ai quản lý", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Customer managed key", "Bạn tạo và toàn quyền: key policy, bật/tắt, xóa, rotation (tùy chọn, mặc định mỗi năm).", "Cần tự phân quyền, chia sẻ cho account khác, kiểm soát rotation.", "Có phí hằng tháng cho mỗi key. Dùng key được ghi vào CloudTrail."],
            ["AWS managed key", "Dịch vụ AWS tạo trong account của bạn (tên dạng aws/s3, aws/ebs). Tự rotation mỗi năm.", "Muốn mã hóa bằng KMS và xem được log, không cần tự quản lý.", "Không sửa được key policy nên <b>không chia sẻ cross-account</b>. Không phí hằng tháng, vẫn ghi vào CloudTrail."],
            ["AWS owned key", "AWS sở hữu, dùng chung cho nhiều khách hàng, không nằm trong account của bạn.", "Chỉ cần dữ liệu được mã hóa, không có yêu cầu về key.", "Miễn phí, nhưng <b>không xem và không audit được</b> trong CloudTrail."]
          ]
        },
        {
          "label": "Envelope encryption",
          "text": "KMS mã hóa data key; data key mã hóa dữ liệu (cho dữ liệu lớn hơn 4 KB)."
        },
        {
          "label": "Encryption context",
          "text": "cặp key-value (dữ liệu xác thực bổ sung, AAD) gửi kèm khi encrypt; lúc decrypt phải gửi đúng cặp đó, và nó được ghi vào CloudTrail. Encryption context <b>không dùng để sinh key</b> mới."
        }
      ]
    },
    {
      "title": "Rotation và phạm vi region",
      "items": [
        {
          "label": "Automatic key rotation",
          "text": "áp dụng cho customer managed key: KMS tạo key material mới định kỳ (mặc định mỗi năm), giữ nguyên key ID/ARN, dữ liệu cũ không phải mã hóa lại. Manual rotation = tạo key mới rồi đổi alias, tốn công hơn."
        },
        {
          "label": "Imported key material (BYOK)",
          "text": "KMS key dùng key material tự import <b>không hỗ trợ automatic rotation</b>, phải tự rotate (tạo key mới, import, đổi alias)."
        },
        {
          "label": "Key gắn với một region",
          "text": "copy snapshot mã hóa sang region khác thì phải mã hóa lại bằng key ở region đích. AWS managed key (aws/ebs, aws/rds...) cũng là key <b>riêng của từng region</b>, chỉ trùng tên, không dùng chung toàn cầu."
        },
        {
          "label": "Multi-Region key",
          "list": [
            "Cùng key material <b>và cùng key ID</b> ở các region → mã hóa ở region A, giải mã ở region B.",
            "<b>Không convert được</b> single-Region key thành multi-Region key, cũng không có kiểu \"share key sang region khác\"."
          ]
        }
      ]
    },
    {
      "title": "CloudHSM và lưu secret",
      "items": [
        {
          "label": "CloudHSM",
          "text": "HSM chuyên dụng single-tenant, <b>bạn tự quản lý key</b> hoàn toàn, chuẩn FIPS 140-2 Level 3 (hiện nay: loại HSM mới đạt FIPS 140-3 Level 3)."
        },
        {
          "type": "table",
          "label": "Secrets Manager vs SSM Parameter Store",
          "columns": ["Tiêu chí", "Secrets Manager", "SSM Parameter Store"],
          "rows": [
            ["Lưu gì", "Secret", "Config và secret"],
            ["Rotation", "<b>tự động rotation</b> (tích hợp sẵn với RDS)", "Không có rotation tự động sẵn"],
            ["Phí", "Có phí", "Tier Standard miễn phí"]
          ]
        }
      ]
    },
    {
      "title": "ACM: chứng chỉ SSL/TLS",
      "items": [
        {
          "label": "ACM",
          "list": [
            "Cấp và tự gia hạn chứng chỉ SSL/TLS cho ELB, CloudFront, API Gateway (chứng chỉ cho CloudFront phải tạo ở us-east-1).",
            "Tự gia hạn chứng chỉ do ACM cấp, nhưng <b>không tự gia hạn chứng chỉ imported</b>.",
            "Theo dõi hạn: AWS Config managed rule <b>acm-certificate-expiration-check</b>, hoặc metric DaysToExpiry / EventBridge event (bắt đầu từ 45 ngày trước hạn)."
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Cần audit ai đã dùng key", "a": "<b>KMS customer managed key</b> + CloudTrail."},
    {
      "q": "Chia sẻ snapshot mã hóa cho account khác",
      "a": "<b>customer managed key</b> + cấp quyền trong key policy."
    },
    {"q": "SSE-KMS làm phí request KMS cao", "a": "<b>S3 Bucket Key</b>."},
    {
      "q": "Mã hóa at rest + audit việc dùng key + rotate hằng năm, ít vận hành",
      "a": "<b>SSE-KMS + automatic rotation</b>. Loại SSE-S3, SSE-C."
    },
    {
      "q": "Cần rotation tự động hằng năm, ít vận hành",
      "a": "dùng key material do KMS tạo; imported key material không tự rotate."
    },
    {
      "q": "Replicate dữ liệu S3 mã hóa sang region khác, dùng cùng key",
      "a": "<b>multi-Region key</b> (bucket mới + replication + copy dữ liệu cũ)."
    },
    {"q": "Key do khách hàng kiểm soát hoàn toàn, HSM single-tenant", "a": "<b>CloudHSM</b>."},
    {"q": "Tự động rotation mật khẩu database", "a": "<b>Secrets Manager</b>."},
    {"q": "Lưu config đơn giản, rẻ", "a": "<b>Parameter Store</b>."},
    {"q": "HTTPS cho ALB với chứng chỉ tự gia hạn", "a": "<b>ACM</b>."},
    {
      "q": "Cảnh báo chứng chỉ imported sắp hết hạn, ít công nhất",
      "a": "<b>Config rule acm-certificate-expiration-check</b> + SNS."
    }
  ],
  "compare": []
});
