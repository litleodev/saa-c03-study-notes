// KMS, CloudHSM & Secrets — AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM. Schema: xem data/README.md
SAA.add("service", {
  "id": "kms",
  "name": "KMS, CloudHSM & Secrets",
  "fullName": "AWS KMS / AWS CloudHSM / Secrets Manager / SSM Parameter Store / ACM",
  "priority": 3,
  "summary": "Nhóm dịch vụ giữ những thứ bí mật của hệ thống: KMS và CloudHSM tạo và quản lý key mã hóa, Secrets Manager và Parameter Store lưu secret và cấu hình, ACM cấp và gia hạn chứng chỉ SSL/TLS. Nhờ chúng, dữ liệu được mã hóa mà ứng dụng không phải tự giữ key hay mật khẩu.",
  "sections": [
    {
      "title": "Khái niệm nền về mã hóa",
      "items": [
        {
          "label": "Encryption (mã hóa)",
          "text": "Việc biến dữ liệu đọc được (<b>plaintext</b>) thành dữ liệu không đọc được (<b>ciphertext</b>) bằng một thuật toán và một <b>key</b> (khóa). Chỉ ai có đúng key mới giải mã (decrypt) ciphertext trở lại thành plaintext, nên bảo vệ dữ liệu thực chất là bảo vệ key.",
          "children": [
            {
              "label": "Encryption at rest",
              "text": "Mã hóa dữ liệu <b>khi đang nằm yên trên nơi lưu trữ</b>: object trong S3, volume EBS, database RDS, snapshot, backup. Nếu ổ đĩa hoặc file bị lấy đi, người lấy vẫn không đọc được nội dung vì không có key."
            },
            {
              "label": "Encryption in transit",
              "text": "Mã hóa dữ liệu <b>khi đang truyền trên mạng</b> giữa hai bên, thường bằng giao thức SSL/TLS (HTTPS). Người nghe lén đường truyền không đọc được nội dung."
            },
            {
              "type": "table",
              "label": "So sánh encryption at rest và encryption in transit",
              "columns": ["Tiêu chí", "Encryption at rest", "Encryption in transit"],
              "rows": [
                ["Bảo vệ dữ liệu lúc nào", "Khi đang lưu trên đĩa, trong S3, trong database", "Khi đang đi trên đường truyền mạng"],
                ["Chống lại", "Việc lấy được ổ đĩa, file, snapshot", "Việc nghe lén hoặc sửa gói tin trên đường truyền"],
                ["Công cụ trên AWS", "Key của KMS hoặc CloudHSM", "Chứng chỉ SSL/TLS, do ACM cấp và quản lý"]
              ]
            }
          ]
        },
        {
          "label": "Mã hóa đối xứng và bất đối xứng",
          "text": "Hai kiểu mã hóa, khác nhau ở số key tham gia.",
          "children": [
            {
              "label": "Mã hóa đối xứng (symmetric)",
              "text": "Kiểu mã hóa dùng <b>cùng một key</b> để mã hóa và giải mã, ví dụ thuật toán AES-256. Tốc độ nhanh, phù hợp với dữ liệu lớn; bên nào cần giải mã thì phải có chính key đó. KMS key mặc định là key đối xứng."
            },
            {
              "label": "Mã hóa bất đối xứng (asymmetric)",
              "text": "Kiểu mã hóa dùng <b>một cặp key</b>: <b>public key</b> (công khai cho mọi người) và <b>private key</b> (giữ bí mật). Dữ liệu mã hóa bằng public key chỉ giải mã được bằng private key tương ứng. Ví dụ thuật toán RSA. Chậm hơn mã hóa đối xứng; dùng trong SSL/TLS và chữ ký số."
            },
            {
              "type": "table",
              "label": "So sánh mã hóa đối xứng và bất đối xứng",
              "columns": ["Tiêu chí", "Đối xứng", "Bất đối xứng"],
              "rows": [
                ["Số key", "Một key dùng cho cả hai chiều", "Một cặp: public key và private key"],
                ["Tốc độ", "Nhanh", "Chậm hơn"],
                ["Thường dùng cho", "Mã hóa dữ liệu lưu trữ (S3, EBS, RDS)", "SSL/TLS, chữ ký số, bên ngoài AWS cần mã hóa mà không được gọi KMS"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "KMS và các loại key",
      "items": [
        {
          "label": "KMS",
          "text": "<b>AWS Key Management Service</b> là dịch vụ được quản lý để <b>tạo, lưu và kiểm soát key mã hóa</b>.",
          "list": [
            "Key <b>không rời khỏi KMS ở dạng chưa mã hóa</b>. Ứng dụng và các dịch vụ AWS không cầm key, mà <b>gọi API</b> của KMS để mã hóa và giải mã.",
            "Tích hợp với hầu hết dịch vụ AWS (S3, EBS, RDS...): bật mã hóa là dịch vụ đó tự gọi KMS.",
            "Việc dùng key được ghi vào <b>CloudTrail</b> (dịch vụ ghi lại lịch sử gọi API trong account), nên biết được ai đã dùng key nào, lúc nào."
          ]
        },
        {
          "label": "KMS key",
          "text": "Một key do KMS quản lý, gồm phần định danh (key ID, ARN), metadata và <b>key material</b>. Mỗi KMS key thuộc một trong ba loại, khác nhau ở chỗ <b>bạn kiểm soát được bao nhiêu</b>.",
          "children": [
            {
              "label": "Customer managed key",
              "text": "KMS key do <b>bạn tạo và toàn quyền quản lý</b> trong account của mình.",
              "list": [
                "Bạn quyết định <b>key policy</b>, bật/tắt, xóa key, và rotation (tùy chọn, mặc định mỗi năm).",
                "Chia sẻ được cho account khác bằng cách cấp quyền trong key policy.",
                "Có <b>phí hằng tháng</b> cho mỗi key. Việc dùng key được ghi vào CloudTrail.",
                "Phù hợp khi cần tự phân quyền, chia sẻ cho account khác, hoặc kiểm soát rotation."
              ]
            },
            {
              "label": "AWS managed key",
              "text": "KMS key do <b>một dịch vụ AWS tạo trong account của bạn</b> để dùng cho chính dịch vụ đó, tên dạng <b>aws/s3</b>, <b>aws/ebs</b>.",
              "list": [
                "Tự rotation mỗi năm, bạn không phải quản lý gì.",
                "<b>Không sửa được key policy</b> nên <b>không chia sẻ cross-account</b> (giữa các account) được.",
                "Không có phí hằng tháng, và việc dùng key vẫn được ghi vào CloudTrail.",
                "Phù hợp khi muốn mã hóa bằng KMS và xem được log, nhưng không cần tự quản lý key."
              ]
            },
            {
              "label": "AWS owned key",
              "text": "Key do <b>AWS sở hữu</b>, dùng chung cho nhiều khách hàng và <b>không nằm trong account của bạn</b>.",
              "list": [
                "Miễn phí, nhưng bạn <b>không xem và không audit được</b> trong CloudTrail.",
                "Phù hợp khi chỉ cần dữ liệu được mã hóa, không có yêu cầu gì về key."
              ]
            },
            {
              "type": "table",
              "label": "So sánh ba loại KMS key",
              "note": "Điểm khác nhau chính: bạn kiểm soát được bao nhiêu.",
              "columns": ["Tiêu chí", "Customer managed key", "AWS managed key", "AWS owned key"],
              "rows": [
                ["Ai tạo và quản lý", "Bạn", "Dịch vụ AWS, trong account của bạn", "AWS, ngoài account của bạn"],
                ["Key policy", "Tự viết và sửa được", "Không sửa được", "Không thấy"],
                ["Chia sẻ cross-account", "<b>Được</b>", "<b>Không</b>", "Không"],
                ["Rotation", "Tùy chọn, mặc định mỗi năm", "Tự động mỗi năm", "Do AWS lo"],
                ["Audit bằng CloudTrail", "Có", "Có", "<b>Không</b>"],
                ["Phí hằng tháng", "Có, tính cho mỗi key", "Không", "Miễn phí"]
              ]
            }
          ]
        },
        {
          "label": "Thành phần của một KMS key",
          "children": [
            {
              "label": "Key material",
              "text": "Chuỗi bit bí mật mà thuật toán thực sự dùng để mã hóa và giải mã, tức là <b>phần \"ruột\" của key</b>. Mặc định KMS tự sinh key material; bạn cũng có thể tự import (xem Imported key material)."
            },
            {
              "label": "Key policy",
              "text": "<b>Resource policy gắn trên một KMS key</b>, quy định principal (user, role, account) nào được quản lý và được dùng key đó. Mỗi KMS key có đúng một key policy. Cho account khác dùng key là thêm account đó vào key policy; AWS managed key không sửa được key policy nên không chia sẻ được."
            },
            {
              "label": "Alias",
              "text": "<b>Tên thân thiện</b> trỏ tới một KMS key, ví dụ alias/app-key. Ứng dụng gọi key qua alias, nên khi cần thay key chỉ việc trỏ alias sang key mới mà không phải sửa ứng dụng."
            }
          ]
        }
      ]
    },
    {
      "title": "Cách KMS mã hóa dữ liệu",
      "items": [
        {
          "label": "Data key",
          "text": "Một key đối xứng do KMS sinh ra theo yêu cầu, dùng để <b>mã hóa trực tiếp dữ liệu</b> ở bên ngoài KMS. KMS trả về hai bản của data key: một bản plaintext để dùng ngay, và một bản đã được mã hóa bằng KMS key để lưu lại cạnh dữ liệu."
        },
        {
          "label": "Envelope encryption",
          "text": "Kỹ thuật mã hóa <b>hai lớp</b>: <b>data key mã hóa dữ liệu</b>, còn <b>KMS key mã hóa data key</b>.",
          "list": [
            "KMS chỉ mã hóa trực tiếp được dữ liệu tối đa <b>4 KB</b>, nên dữ liệu lớn hơn 4 KB phải dùng envelope encryption.",
            "Khi mã hóa: xin KMS một data key, dùng bản plaintext mã hóa dữ liệu rồi xóa nó khỏi bộ nhớ, lưu bản data key đã mã hóa cùng với dữ liệu.",
            "Khi giải mã: gửi bản data key đã mã hóa cho KMS để nhận lại bản plaintext, rồi dùng nó giải mã dữ liệu.",
            "Dữ liệu lớn không phải gửi qua KMS, và KMS key vẫn không bao giờ rời khỏi KMS."
          ]
        },
        {
          "label": "Encryption context",
          "text": "Một tập <b>cặp key-value không bí mật</b> gửi kèm khi encrypt, đóng vai trò dữ liệu xác thực bổ sung (AAD, additional authenticated data).",
          "list": [
            "Lúc decrypt phải gửi <b>đúng cặp key-value đó</b>, sai thì giải mã thất bại.",
            "Encryption context được ghi vào CloudTrail, giúp biết thao tác mã hóa/giải mã thuộc về dữ liệu nào.",
            "Encryption context <b>không dùng để sinh key</b> mới."
          ]
        }
      ]
    },
    {
      "title": "Rotation và phạm vi Region",
      "items": [
        {
          "label": "Key rotation",
          "text": "Việc <b>thay key material định kỳ</b> để giảm lượng dữ liệu bị lộ nếu một key material bị lộ.",
          "children": [
            {
              "label": "Automatic key rotation",
              "text": "Tính năng của customer managed key: KMS tự tạo <b>key material mới</b> định kỳ (mặc định mỗi năm) và <b>giữ nguyên key ID/ARN</b>. KMS vẫn giữ các key material cũ để giải mã, nên dữ liệu cũ không phải mã hóa lại và ứng dụng không phải sửa gì."
            },
            {
              "label": "Manual rotation",
              "text": "Cách rotate tự làm: <b>tạo một KMS key mới</b> rồi <b>đổi alias</b> sang key mới. Key ID thay đổi và phải giữ key cũ để giải mã dữ liệu cũ, nên tốn công hơn automatic rotation. Từ 06/2025 KMS còn có <b>on-demand rotation</b>: bấm rotate ngay trên cùng KMS key (không đổi key ID), không cần tạo key mới."
            },
            {
              "label": "Imported key material (BYOK)",
              "text": "Key material do <b>bạn tự tạo ở bên ngoài rồi import vào KMS key</b> (Bring Your Own Key), thay vì để KMS sinh ra. KMS key dùng imported key material <b>không hỗ trợ automatic rotation</b>, phải tự rotate. Từ 06/2025 có hai cách: (1) import key material mới vào <b>cùng KMS key</b> rồi gọi <b>on-demand rotation</b> (key ID giữ nguyên); (2) cách cũ: tạo key mới, import key material mới, đổi alias. Bạn phải tự giữ bản sao key material bên ngoài AWS."
            },
            {
              "type": "table",
              "label": "So sánh automatic rotation và manual rotation",
              "columns": ["Tiêu chí", "Automatic rotation", "Manual rotation"],
              "rows": [
                ["Ai thực hiện", "KMS tự làm theo chu kỳ (mặc định mỗi năm)", "Bạn tự tạo key mới và đổi alias"],
                ["Key ID/ARN", "Giữ nguyên", "Thay đổi (key mới)"],
                ["Dữ liệu cũ", "Không phải mã hóa lại", "Phải giữ key cũ để giải mã"],
                ["Key dùng imported key material", "<b>Không</b> hỗ trợ", "Hỗ trợ (on-demand rotation trên cùng key, hoặc tạo key mới rồi đổi alias)"]
              ]
            }
          ]
        },
        {
          "label": "Phạm vi Region của KMS key",
          "text": "KMS là dịch vụ theo Region: mỗi KMS key <b>gắn với một Region</b> và chỉ dùng được trong Region đó.",
          "children": [
            {
              "label": "Single-Region key",
              "text": "Loại KMS key mặc định, chỉ tồn tại trong <b>một Region</b>.",
              "list": [
                "Copy snapshot mã hóa sang Region khác thì phải mã hóa lại bằng một key ở Region đích.",
                "AWS managed key (aws/ebs, aws/rds...) cũng là key <b>riêng của từng Region</b>, chỉ trùng tên, không dùng chung toàn cầu.",
                "Không có kiểu \"share key sang Region khác\"."
              ]
            },
            {
              "label": "Multi-Region key",
              "text": "Một bộ KMS key đặt ở nhiều Region, có <b>cùng key material và cùng key ID</b>. Nhờ đó dữ liệu mã hóa ở Region A giải mã được ở Region B mà không phải mã hóa lại. <b>Không convert được</b> single-Region key thành multi-Region key; phải tạo multi-Region key ngay từ đầu."
            },
            {
              "type": "table",
              "label": "So sánh single-Region key và multi-Region key",
              "columns": ["Tiêu chí", "Single-Region key", "Multi-Region key"],
              "rows": [
                ["Tồn tại ở", "Một Region", "Nhiều Region (cùng key material, cùng key ID)"],
                ["Dữ liệu mã hóa ở Region A, giải mã ở Region B", "Không được, phải mã hóa lại bằng key ở Region B", "Được"],
                ["Chuyển đổi", "Không convert được thành multi-Region key", "Phải tạo là multi-Region từ đầu"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "CloudHSM",
      "items": [
        {
          "label": "HSM",
          "text": "<b>Hardware Security Module</b> là thiết bị phần cứng chuyên dụng để <b>sinh, lưu key và thực hiện phép mã hóa ngay bên trong thiết bị</b>, có cơ chế chống can thiệp vật lý. Key không thể bị lấy ra khỏi thiết bị ở dạng plaintext.",
          "children": [
            {
              "label": "FIPS 140",
              "text": "Bộ tiêu chuẩn của chính phủ Mỹ dùng để đánh giá mức an toàn của thiết bị mã hóa, chia theo Level; Level càng cao thì yêu cầu càng chặt. <b>Level 3</b> đòi hỏi cơ chế chống can thiệp vật lý."
            },
            {
              "label": "Single-tenant và multi-tenant",
              "text": "<b>Single-tenant</b> nghĩa là phần cứng dành riêng cho một khách hàng; <b>multi-tenant</b> nghĩa là nhiều khách hàng dùng chung phần cứng, được tách biệt về logic."
            }
          ]
        },
        {
          "label": "CloudHSM",
          "text": "Dịch vụ cung cấp <b>HSM chuyên dụng single-tenant</b> chạy trong VPC của bạn.",
          "list": [
            "<b>Bạn tự quản lý key hoàn toàn</b>; AWS chỉ vận hành phần cứng và không truy cập được key.",
            "Đạt chuẩn <b>FIPS 140-2 Level 3</b> (hiện nay: loại HSM mới đạt FIPS 140-3 Level 3)."
          ]
        },
        {
          "type": "table",
          "label": "So sánh KMS và CloudHSM",
          "columns": ["Tiêu chí", "KMS", "CloudHSM"],
          "rows": [
            ["Phần cứng", "HSM do AWS vận hành, nhiều khách hàng dùng chung (multi-tenant)", "HSM dành riêng cho bạn (single-tenant)"],
            ["Ai quản lý key", "AWS quản lý hạ tầng, bạn phân quyền bằng key policy", "Bạn tự quản lý hoàn toàn"],
            ["Tích hợp dịch vụ AWS", "Sẵn với hầu hết dịch vụ", "Ứng dụng tự gọi HSM"],
            ["Công vận hành", "Thấp", "Cao hơn"]
          ]
        }
      ]
    },
    {
      "title": "Lưu secret và cấu hình",
      "items": [
        {
          "label": "Secret",
          "text": "Thông tin bí mật mà ứng dụng cần để đăng nhập hoặc gọi hệ thống khác: mật khẩu database, API key, token. Secret không nên viết thẳng trong code hay file cấu hình; ứng dụng nên đọc secret từ một dịch vụ lưu trữ lúc chạy.",
          "children": [
            {
              "label": "Secret rotation",
              "text": "Việc <b>đổi giá trị của secret định kỳ</b> (ví dụ đổi mật khẩu database mỗi 30 ngày), để một secret bị lộ chỉ dùng được trong thời gian ngắn."
            }
          ]
        },
        {
          "label": "Secrets Manager",
          "text": "Dịch vụ <b>chuyên lưu secret</b>, giá trị được mã hóa bằng KMS.",
          "list": [
            "Có <b>rotation tự động</b>, tích hợp sẵn với RDS: Secrets Manager tự đổi mật khẩu trên database và cập nhật giá trị secret.",
            "Có phí (theo số secret và số lần gọi API)."
          ]
        },
        {
          "label": "SSM Parameter Store",
          "text": "Tính năng của AWS Systems Manager để <b>lưu cấu hình và secret</b> dưới dạng các parameter (cặp tên – giá trị).",
          "list": [
            "Lưu được cả config thường lẫn secret; parameter kiểu <b>SecureString</b> được mã hóa bằng KMS.",
            "<b>Không có rotation tự động sẵn</b>.",
            "Tier <b>Standard miễn phí</b>."
          ]
        },
        {
          "type": "table",
          "label": "So sánh Secrets Manager và SSM Parameter Store",
          "columns": ["Tiêu chí", "Secrets Manager", "SSM Parameter Store"],
          "rows": [
            ["Lưu gì", "Secret", "Config và secret"],
            ["Rotation", "<b>Tự động rotation</b> (tích hợp sẵn với RDS)", "Không có rotation tự động sẵn"],
            ["Phí", "Có phí", "Tier Standard miễn phí"]
          ]
        }
      ]
    },
    {
      "title": "ACM và chứng chỉ SSL/TLS",
      "items": [
        {
          "label": "SSL/TLS",
          "text": "Giao thức <b>mã hóa kết nối giữa client và server</b> (encryption in transit); HTTPS là HTTP chạy trên TLS. SSL là tên cũ, TLS là phiên bản hiện nay.",
          "children": [
            {
              "label": "Chứng chỉ SSL/TLS (certificate)",
              "text": "File do một <b>CA</b> (Certificate Authority, tổ chức cấp chứng chỉ) ký, <b>xác nhận một tên miền thuộc về server đó</b> và chứa public key của server. Trình duyệt dùng chứng chỉ để tin rằng mình đang nói chuyện với đúng website, rồi thiết lập kết nối mã hóa. Chứng chỉ có <b>ngày hết hạn</b>; hết hạn mà chưa gia hạn thì trình duyệt báo lỗi."
            }
          ]
        },
        {
          "label": "ACM",
          "text": "<b>AWS Certificate Manager</b> là dịch vụ <b>cấp, lưu và triển khai chứng chỉ SSL/TLS</b> cho các dịch vụ AWS.",
          "list": [
            "Gắn chứng chỉ vào <b>ELB, CloudFront, API Gateway</b> để các dịch vụ này phục vụ HTTPS.",
            "ACM là dịch vụ theo Region: chứng chỉ dùng cho <b>CloudFront phải tạo ở us-east-1</b>."
          ],
          "children": [
            {
              "label": "Chứng chỉ do ACM cấp",
              "text": "Chứng chỉ public do chính ACM phát hành cho tên miền của bạn. ACM <b>tự gia hạn</b> loại chứng chỉ này trước khi hết hạn."
            },
            {
              "label": "Chứng chỉ imported",
              "text": "Chứng chỉ bạn mua hoặc tạo ở nơi khác rồi import vào ACM để gắn cho dịch vụ AWS. ACM <b>không tự gia hạn</b> chứng chỉ imported; bạn phải tự lấy chứng chỉ mới và import lại trước khi hết hạn."
            },
            {
              "type": "table",
              "label": "So sánh chứng chỉ do ACM cấp và chứng chỉ imported",
              "columns": ["Tiêu chí", "Do ACM cấp", "Imported"],
              "rows": [
                ["Nguồn", "ACM phát hành", "Bạn lấy từ nơi khác rồi import"],
                ["Gia hạn", "<b>ACM tự gia hạn</b>", "<b>Không tự gia hạn</b>, phải tự import lại"]
              ]
            },
            {
              "label": "Theo dõi hạn chứng chỉ",
              "text": "Các cách biết chứng chỉ sắp hết hạn:",
              "list": [
                "AWS Config managed rule <b>acm-certificate-expiration-check</b> (AWS Config là dịch vụ kiểm tra cấu hình tài nguyên theo rule).",
                "CloudWatch metric <b>DaysToExpiry</b>.",
                "<b>EventBridge event</b> do ACM phát, bắt đầu từ 45 ngày trước hạn."
              ]
            }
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
