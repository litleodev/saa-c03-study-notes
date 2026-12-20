// S3 — Amazon Simple Storage Service. Schema: xem data/README.md
SAA.add("service", {
  "id": "s3",
  "name": "S3",
  "fullName": "Amazon Simple Storage Service",
  "priority": 3,
  "summary": "Dịch vụ object storage (lưu dữ liệu thành từng object trong bucket) với dung lượng gần như không giới hạn và độ bền 99.999999999% (11 số 9). Dùng để lưu file, backup, log, dữ liệu phân tích và host static website; truy cập qua API/HTTPS thay vì gắn vào máy như một ổ đĩa.",
  "sections": [
    {
      "title": "Bucket, object và key",
      "items": [
        {
          "label": "Object storage",
          "text": "Kiểu lưu trữ trong đó mỗi file được lưu thành <b>một object nguyên khối</b>, đọc và ghi qua API (HTTP), không gắn vào máy như ổ đĩa và không có cây thư mục thật.",
          "list": [
            "Dung lượng <b>gần như không giới hạn</b>: không phải cấp phát trước, lưu bao nhiêu trả tiền bấy nhiêu.",
            "Độ bền (durability, xác suất không mất dữ liệu) của S3 là <b>99.999999999% (11 số 9)</b>.",
            "Khác với <b>block storage</b> (ổ đĩa gắn vào một máy, ví dụ EBS) và <b>file storage</b> (file system dùng chung có thư mục, ví dụ EFS)."
          ]
        },
        {
          "label": "Bucket",
          "text": "<b>Thùng chứa object</b>, là đơn vị cấp cao nhất của S3: mọi object đều nằm trong một bucket.",
          "list": [
            "Bucket được tạo trong <b>một Region</b>; tên bucket phải <b>duy nhất trên toàn cầu</b>.",
            "Phần lớn cấu hình của S3 đặt ở mức bucket: bucket policy, versioning, mã hóa mặc định, lifecycle, replication."
          ]
        },
        {
          "label": "Object",
          "text": "<b>Một file dữ liệu</b> lưu trong bucket, gồm nội dung (data), <b>key</b> (tên) và metadata (thông tin mô tả object).",
          "list": [
            "Kích thước một object tối đa <b>5 TB</b>. Từ 12/2025 AWS nâng giới hạn này lên 50 TB.",
            "Object không sửa được từng phần: ghi lại cùng key nghĩa là thay cả object bằng bản mới."
          ],
          "children": [
            {
              "label": "Key",
              "text": "<b>Tên đầy đủ của object</b> trong bucket, ví dụ <b>images/2024/cat.jpg</b>. Trong một bucket, mỗi key xác định đúng một object."
            },
            {
              "label": "Prefix",
              "text": "<b>Phần đầu của key</b>, tính đến một dấu / nào đó, ví dụ images/ hoặc images/2024/. S3 không có thư mục thật: console hiển thị prefix như thư mục, và nhiều tính năng (request rate, lifecycle, replication, access point) lọc dữ liệu theo prefix.",
              "list": [
                "Số prefix trong một bucket <b>không giới hạn</b>."
              ]
            }
          ]
        },
        {
          "label": "Consistency",
          "text": "Mức độ nhất quán của dữ liệu khi đọc ngay sau khi ghi. S3 có <b>nhất quán mạnh</b> (strong read-after-write consistency): ghi mới, ghi đè hoặc xóa object xong thì lần đọc ngay sau đó thấy kết quả mới nhất."
        }
      ]
    },
    {
      "title": "Hiệu năng và truyền dữ liệu",
      "items": [
        {
          "label": "Request rate",
          "text": "Số request mỗi giây mà S3 xử lý được, tính <b>theo từng prefix</b> chứ không theo bucket.",
          "list": [
            "Mỗi prefix chịu được ít nhất <b>3.500</b> PUT/COPY/POST/DELETE và <b>5.500</b> GET/HEAD request mỗi giây.",
            "Vì số prefix không giới hạn, chia dữ liệu ra nhiều prefix thì throughput (lượng xử lý được mỗi giây) tăng theo: 10 prefix ≈ 55.000 GET/giây."
          ]
        },
        {
          "label": "Multipart Upload",
          "text": "Cách upload <b>chia một object thành nhiều phần (part)</b>, gửi các phần song song rồi S3 ghép lại thành một object. Phần nào lỗi thì chỉ gửi lại phần đó.",
          "list": [
            "Nên dùng cho file trên <b>100 MB</b>.",
            "<b>Bắt buộc</b> với file trên <b>5 GB</b>."
          ]
        },
        {
          "label": "Byte-Range Fetch",
          "text": "Cách tải <b>chỉ một đoạn byte</b> của object: gửi GET Object kèm HTTP header <b>Range</b>.",
          "list": [
            "Dùng để lấy riêng một phần của object, ví dụ vài trăm byte đầu chứa header/metadata của file.",
            "Gửi song song nhiều range của cùng một object để tăng throughput; đoạn nào lỗi thì chỉ tải lại đoạn đó."
          ],
          "children": [
            {
              "label": "S3 Select",
              "text": "Tính năng <b>lọc nội dung của object bằng câu lệnh SQL</b> và chỉ trả về phần dữ liệu khớp. Khác Byte-Range Fetch ở chỗ lọc theo nội dung chứ không theo vị trí byte; tham số chỉ định đoạn cần quét của S3 Select tên là <b>ScanRange</b>. S3 Select đã ngừng mở cho khách hàng mới từ 07/2024."
            }
          ]
        },
        {
          "label": "Transfer Acceleration (S3TA)",
          "text": "Tính năng của bucket giúp <b>tăng tốc truyền dữ liệu đường dài</b> giữa client và bucket, cho cả <b>upload và download</b>.",
          "list": [
            "Dữ liệu đi vào <b>edge location</b> (điểm hiện diện của AWS gần người dùng) gần nhất, rồi chạy trên backbone (mạng trục riêng) của AWS tới bucket thay vì đi qua internet công cộng.",
            "Nhanh hơn khoảng <b>50–500%</b> với object lớn.",
            "Theo S3 FAQ: dữ liệu trên 1 GB dùng S3TA; dưới 1 GB có thể dùng CloudFront PUT/POST."
          ]
        }
      ]
    },
    {
      "title": "Phân quyền và truy cập",
      "items": [
        {
          "label": "Cơ chế phân quyền",
          "text": "Các lớp kiểm soát quyết định <b>ai được làm gì</b> trên bucket và object. Một request tới S3 được xét qua tất cả các lớp này.",
          "children": [
            {
              "label": "IAM policy",
              "text": "Policy <b>gắn vào user/role</b>, quy định user/role đó làm được gì trên S3. Đây là cách nhìn từ phía <b>người dùng</b>, dùng để cấp quyền cho user/role trong account của mình."
            },
            {
              "label": "Bucket policy",
              "text": "Policy <b>gắn vào bucket</b> (resource policy), quy định ai được làm gì với bucket đó. Đây là cách nhìn từ phía <b>tài nguyên</b>.",
              "list": [
                "Dùng để cho account khác truy cập, bắt buộc HTTPS, hoặc chỉ cho phép truy cập từ CloudFront hay từ một VPC Endpoint.",
                "Kích thước tối đa <b>20 KB</b>, nên không hợp để liệt kê quyền cho rất nhiều user."
              ]
            },
            {
              "label": "Block Public Access",
              "text": "<b>Công tắc chặn mọi truy cập public</b>, đặt ở mức bucket hoặc cả account, nhằm đảm bảo không ai vô tình mở public.",
              "list": [
                "Bật mặc định ở bucket mới.",
                "<b>Thắng cả bucket policy và ACL</b>: policy có cho public thì request vẫn bị chặn."
              ]
            },
            {
              "label": "ACL",
              "text": "<b>Access Control List</b>: cơ chế phân quyền cũ, cấp quyền theo từng bucket hoặc từng object. Tắt mặc định ở bucket mới và hầu như không cần nữa; nên dùng policy."
            },
            {
              "type": "table",
              "label": "So sánh các cơ chế phân quyền",
              "columns": ["Cơ chế", "Cách hoạt động", "Dùng khi", "Phân biệt"],
              "rows": [
                ["IAM policy", "Gắn vào user/role, quy định người đó làm được gì trên S3.", "Cấp quyền cho user/role trong account của mình.", "Nhìn từ phía <b>người dùng</b>."],
                ["Bucket policy", "Gắn vào bucket, quy định ai được làm gì với bucket.", "Cho account khác truy cập, bắt buộc HTTPS, chỉ cho phép từ CloudFront hoặc một VPC Endpoint.", "Nhìn từ phía <b>tài nguyên</b>. Kích thước tối đa <b>20 KB</b>, nên không hợp để liệt kê quyền cho rất nhiều user."],
                ["Block Public Access", "Công tắc chặn mọi truy cập public, đặt ở mức bucket hoặc cả account. Bật mặc định ở bucket mới.", "Đảm bảo không ai vô tình mở public.", "Thắng cả bucket policy và ACL: policy có cho public thì vẫn bị chặn."],
                ["ACL", "Cơ chế cũ, cấp quyền theo từng bucket hoặc object.", "Hầu như không cần nữa.", "Tắt mặc định ở bucket mới; nên dùng policy."]
              ]
            }
          ]
        },
        {
          "label": "S3 Access Points",
          "text": "Các <b>điểm truy cập có tên riêng</b> tạo trên một bucket: mỗi ứng dụng/team dùng một access point với <b>hostname và policy riêng</b>.",
          "list": [
            "Policy của access point giới hạn được theo prefix, và có thể chỉ cho truy cập từ một VPC.",
            "Đơn giản hóa phân quyền trên bucket dùng chung: nhiều policy nhỏ theo từng access point thay cho một bucket policy khổng lồ.",
            "Access Point chỉ là cơ chế phân quyền, <b>không đổi đường mạng</b>: không có VPC endpoint thì traffic vẫn đi qua public endpoint của S3."
          ]
        },
        {
          "label": "Pre-signed URL",
          "text": "Một <b>URL có kèm chữ ký và thời hạn</b>, cho phép người cầm URL upload hoặc download đúng một object trong thời gian đó mà không cần tài khoản AWS.",
          "list": [
            "URL mang quyền của người tạo ra nó và tự hết hiệu lực khi hết hạn.",
            "Nhờ vậy chia sẻ được object tạm thời mà <b>không cần public bucket</b>."
          ]
        },
        {
          "label": "Static website hosting",
          "text": "Tính năng cho bucket <b>phục vụ trực tiếp một static website</b> (trang chỉ gồm file tĩnh như HTML, CSS, JavaScript, ảnh; không có code chạy phía server).",
          "list": [
            "Kết hợp CloudFront + <b>Origin Access Control (OAC)</b> để bucket không cần public: OAC là cơ chế của <a href=\"#cloudfront\">CloudFront</a> ký request gửi tới S3, và bucket policy chỉ cho phép request đến từ distribution đó."
          ]
        }
      ]
    },
    {
      "title": "Mã hóa",
      "items": [
        {
          "label": "Server-side encryption (SSE)",
          "text": "Mã hóa phía server: <b>S3 mã hóa object khi ghi xuống đĩa và giải mã khi đọc</b>, ứng dụng không phải tự làm. Ba kiểu SSE khác nhau ở chỗ <b>ai giữ key</b>.",
          "list": [
            "SSE-S3, SSE-KMS và SSE-C đều do S3 mã hóa bằng <b>AES-256</b>, không chọn được thuật toán."
          ],
          "children": [
            {
              "label": "SSE-S3",
              "text": "Kiểu SSE mà <b>S3 tự quản lý key</b> và tự mã hóa. Đây là mặc định cho mọi object mới.",
              "list": [
                "Mỗi object được mã hóa bằng một <b>key riêng</b>; key này lại được mã hóa bằng root key do S3 tự rotate (xoay vòng, thay key mới) định kỳ.",
                "Không tốn phí, nhưng không kiểm soát hay audit (kiểm tra lịch sử sử dụng) được key."
              ]
            },
            {
              "label": "SSE-KMS",
              "text": "Kiểu SSE mà S3 mã hóa bằng <b>key nằm trong KMS</b> (Key Management Service, dịch vụ quản lý key mã hóa của AWS).",
              "list": [
                "Kiểm soát được ai được dùng key, và audit được việc dùng key qua CloudTrail.",
                "Người đọc object cần <b>cả quyền S3 lẫn quyền KMS</b>.",
                "Có phí và có giới hạn số request tới KMS; S3 Bucket Key giúp giảm số request này."
              ]
            },
            {
              "label": "S3 Bucket Key",
              "text": "Tùy chọn của SSE-KMS: S3 lấy một <b>bucket-level key</b> từ KMS rồi tự sinh data key (key dùng để mã hóa dữ liệu) cho từng object, thay vì gọi KMS cho mỗi object.",
              "list": [
                "Giảm request từ S3 tới KMS tới <b>99%</b>, tức giảm phí KMS.",
                "Vẫn là SSE-KMS, vẫn audit được qua CloudTrail.",
                "Chỉ áp dụng cho object mới."
              ]
            },
            {
              "label": "SSE-C",
              "text": "Kiểu SSE mà <b>bạn tự giữ key</b> (customer-provided key): bạn gửi key kèm mỗi request, S3 dùng key đó để mã hóa rồi bỏ key đi.",
              "list": [
                "Bắt buộc dùng HTTPS.",
                "Mất key là mất dữ liệu.",
                "AWS không lưu key nên không có key rotation hay audit việc dùng key có sẵn; muốn rotate phải tự xây giải pháp.",
                "Từ 04/2026, SSE-C bị tắt mặc định ở bucket mới; muốn dùng phải bật lại."
              ]
            }
          ]
        },
        {
          "label": "Client-side encryption",
          "text": "Mã hóa phía client: <b>ứng dụng tự mã hóa dữ liệu trước khi upload</b>, S3 chỉ lưu dữ liệu đã mã hóa.",
          "list": [
            "AWS không thấy được dữ liệu gốc.",
            "Bạn tự lo cả mã hóa lẫn giải mã.",
            "Là kiểu duy nhất tự chọn được thuật toán mã hóa (ví dụ thuật toán riêng của công ty)."
          ]
        },
        {
          "type": "table",
          "label": "So sánh các kiểu mã hóa",
          "note": "Điểm khác nhau chính: ai giữ key và ai thực hiện mã hóa. SSE-S3, SSE-KMS, SSE-C đều do S3 mã hóa bằng <b>AES-256</b>, không chọn được thuật toán; chỉ client-side encryption tự chọn được thuật toán.",
          "columns": ["Kiểu", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["SSE-S3", "S3 tự quản lý key và mã hóa. Mặc định cho mọi object mới. Mỗi object được mã hóa bằng một <b>key riêng</b>, key này lại được mã hóa bằng root key do S3 tự rotate định kỳ.", "Chỉ cần mã hóa khi lưu trữ, không có yêu cầu thêm.", "Không phí, không kiểm soát hay audit được key."],
            ["SSE-KMS", "S3 mã hóa bằng key trong KMS.", "Cần kiểm soát ai được dùng key, cần audit qua CloudTrail.", "Người đọc cần cả quyền S3 lẫn quyền KMS. Có phí và giới hạn số request KMS; bật S3 Bucket Key để giảm."],
            ["SSE-C", "Bạn gửi key kèm mỗi request (bắt buộc HTTPS), S3 mã hóa rồi bỏ key đi.", "Phải tự giữ key nhưng muốn S3 làm việc mã hóa.", "Mất key là mất dữ liệu. AWS không lưu key nên không có key rotation hay audit việc dùng key có sẵn; muốn rotate phải tự xây giải pháp. Từ 04/2026 bị tắt mặc định ở bucket mới, muốn dùng phải bật lại."],
            ["Client-side encryption", "Ứng dụng mã hóa trước khi upload.", "AWS không được thấy dữ liệu gốc.", "Bạn tự lo cả mã hóa lẫn giải mã."]
          ]
        }
      ]
    },
    {
      "title": "Bảo vệ dữ liệu",
      "items": [
        {
          "label": "Versioning",
          "text": "Tính năng của bucket <b>giữ lại mọi phiên bản của object</b>: ghi đè một key sẽ tạo phiên bản mới, phiên bản cũ vẫn còn.",
          "list": [
            "Đã bật thì chỉ <b>tạm dừng</b> (suspend) được, không tắt hẳn."
          ],
          "children": [
            {
              "label": "Delete marker",
              "text": "<b>Dấu đánh dấu đã xóa</b>: khi xóa thông thường một object trong bucket bật versioning, S3 không xóa dữ liệu mà chỉ thêm một delete marker làm phiên bản mới nhất. Xóa marker đó thì object được khôi phục."
            },
            {
              "label": "MFA Delete",
              "text": "Thiết lập bắt nhập <b>mã MFA</b> (Multi-Factor Authentication, xác thực nhiều yếu tố) khi <b>xóa vĩnh viễn một phiên bản</b> hoặc đổi trạng thái versioning.",
              "list": [
                "Cần bật versioning, và chỉ <b>root account</b> bật được.",
                "Chỉ thêm một bước xác thực, không cấm xóa hoàn toàn như Object Lock."
              ]
            }
          ]
        },
        {
          "label": "Object Lock",
          "text": "Tính năng <b>chống sửa/xóa object</b> theo mô hình <b>WORM</b> (Write Once Read Many: ghi một lần, đọc nhiều lần).",
          "list": [
            "Cần bật versioning; khóa áp dụng cho <b>từng phiên bản object</b>.",
            "Có hai retention mode (chế độ giữ theo thời hạn) là Governance và Compliance, cùng với Legal Hold."
          ],
          "children": [
            {
              "label": "Governance mode",
              "text": "Retention mode trong đó không ai xóa được object trong thời hạn, <b>trừ người có quyền đặc biệt</b> (s3:BypassGovernanceRetention). Dùng để chống xóa nhầm nội bộ mà vẫn để admin xử lý ngoại lệ."
            },
            {
              "label": "Compliance mode",
              "text": "Retention mode trong đó <b>không ai</b> xóa được object trong thời hạn, <b>kể cả root</b>, và không rút ngắn được thời hạn. Dùng cho quy định pháp lý bắt buộc lưu N năm."
            },
            {
              "label": "Legal Hold",
              "text": "Một khóa <b>không có ngày hết hạn</b>, giữ object cho đến khi người có quyền gỡ ra. Độc lập với hai retention mode, không cần đặt thời hạn. Dùng để giữ bằng chứng cho vụ kiện khi chưa biết phải giữ bao lâu."
            },
            {
              "type": "table",
              "label": "So sánh Governance, Compliance và Legal Hold",
              "columns": ["Chế độ", "Cách hoạt động", "Dùng khi", "Phân biệt"],
              "rows": [
                ["Governance", "Không ai xóa được trong thời hạn, trừ người có quyền đặc biệt (s3:BypassGovernanceRetention).", "Chống xóa nhầm nội bộ, vẫn để admin xử lý ngoại lệ.", "<b>Vẫn có người</b> bỏ qua được."],
                ["Compliance", "Không ai xóa được trong thời hạn, <b>kể cả root</b>. Không rút ngắn được thời hạn.", "Quy định pháp lý bắt buộc lưu N năm.", "Không có ngoại lệ, kể cả admin/root."],
                ["Legal Hold", "Khóa không có ngày hết hạn, đến khi người có quyền gỡ ra.", "Giữ bằng chứng cho vụ kiện, chưa biết bao lâu.", "Độc lập với hai chế độ trên, không cần đặt thời hạn."]
              ]
            }
          ]
        },
        {
          "label": "Glacier Vault Lock",
          "text": "Cơ chế WORM của <b>Glacier</b>: đặt bằng một policy cho cả một <b>vault</b> (kho chứa archive của Glacier); policy đã khóa thì không đổi được nữa. Vault Lock áp dụng cho vault của Glacier, còn dữ liệu trong bucket S3 dùng Object Lock."
        }
      ]
    },
    {
      "title": "Replication và copy dữ liệu",
      "items": [
        {
          "label": "Replication",
          "text": "Tính năng <b>tự động sao chép object</b> từ bucket nguồn sang bucket đích, chạy bất đồng bộ (không sao chép ngay tức thì mà sau khi ghi xong).",
          "list": [
            "Yêu cầu bật <b>versioning ở cả hai bucket</b>.",
            "Chỉ áp dụng cho <b>object mới</b> ghi sau khi bật replication; object đã có từ trước không tự được sao chép.",
            "Replicate object SSE-KMS: chỉ định KMS key ở Region đích; role replication cần kms:Decrypt (nguồn) và kms:Encrypt (đích)."
          ],
          "children": [
            {
              "label": "CRR (Cross-Region Replication)",
              "text": "Replication giữa hai bucket ở <b>hai Region khác nhau</b>."
            },
            {
              "label": "SRR (Same-Region Replication)",
              "text": "Replication giữa hai bucket trong <b>cùng một Region</b>."
            },
            {
              "label": "S3 Batch Replication",
              "text": "Tính năng replicate <b>các object đã có từ trước</b> khi bật replication, tức phần mà replication thông thường bỏ qua. Cũng dùng được để copy một lần giữa hai bucket: chạy Batch Replication xong thì xóa replication config."
            }
          ]
        },
        {
          "label": "aws s3 sync",
          "text": "Lệnh của AWS CLI <b>đồng bộ nội dung</b> giữa hai nơi (thư mục local với bucket, hoặc bucket với bucket, kể cả khác Region).",
          "list": [
            "Chỉ copy object <b>còn thiếu hoặc đã thay đổi</b>, nên chạy lại được khi bị ngắt giữa chừng.",
            "Là cách copy một lần giữa hai bucket, không tự chạy tiếp cho object mới như replication."
          ]
        },
        {
          "label": "S3 Multi-Region Access Point",
          "text": "Một <b>endpoint toàn cầu</b> định tuyến request tới bucket gần nhất trong số các bucket nằm ở nhiều Region.",
          "list": [
            "Có failover giữa các Region.",
            "Chỉ là <b>định tuyến truy cập</b>, không tự sao chép dữ liệu; thường dùng kèm CRR để các bucket có cùng dữ liệu."
          ]
        }
      ]
    },
    {
      "title": "Sự kiện, xử lý hàng loạt và giám sát",
      "items": [
        {
          "label": "S3 Event Notifications",
          "text": "Tính năng để bucket <b>gửi thông báo khi có sự kiện</b> xảy ra với object (ví dụ object được tạo hoặc bị xóa). Đích nhận là Lambda, SQS, SNS hoặc EventBridge."
        },
        {
          "label": "S3 Batch Operations",
          "text": "Tính năng <b>chạy một thao tác trên hàng loạt object</b> (tới hàng tỷ object) trong một job.",
          "list": [
            "Thao tác hỗ trợ: copy, gắn tag, đổi ACL, restore từ Glacier, gọi Lambda.",
            "Danh sách object cần xử lý lấy từ một <b>manifest</b> (file liệt kê object) hoặc từ báo cáo S3 Inventory."
          ],
          "children": [
            {
              "label": "S3 Inventory",
              "text": "Báo cáo định kỳ <b>liệt kê các object trong bucket</b> kèm metadata của chúng, xuất ra file."
            }
          ]
        },
        {
          "label": "S3 Storage Lens",
          "text": "<b>Dashboard tập trung</b> về dung lượng, hoạt động và <b>cấu hình bảo vệ dữ liệu</b> (versioning, encryption, replication, Object Lock...) của mọi bucket trên <b>nhiều Region và nhiều account</b> (qua Organizations).",
          "list": [
            "Free metrics có sẵn.",
            "<b>Advanced metrics and recommendations</b> (có phí) thêm activity metrics, gợi ý, lịch sử 15 tháng và publish lên CloudWatch.",
            "Khác <a href=\"#s3-classes\">Storage Class Analysis</a>, vốn chỉ gợi ý chuyển Standard → Standard-IA cho một bucket/prefix."
          ]
        }
      ]
    },
    {
      "title": "Truy cập kiểu file",
      "items": [
        {
          "label": "Mountpoint for Amazon S3",
          "text": "<b>Client mã nguồn mở cho Linux</b> cho phép mount một bucket thành thư mục, để ứng dụng đọc/ghi object qua giao diện file.",
          "list": [
            "Không hỗ trợ Windows, không có file locking hay NTFS permission, không phải shared file system POSIX đầy đủ như EFS hoặc FSx.",
            "Mountpoint là client chạy trên <b>từng máy Linux/EC2</b>, không phải gateway dùng chung cho máy on-premises. File share có cache cục bộ cho on-premises là vai trò của S3 File Gateway."
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Lỗi vượt request rate lúc cao điểm",
      "a": "chia object ra <b>nhiều prefix</b> trong cùng bucket. Loại tạo bucket mới cho mỗi customer hoặc mỗi ngày."
    },
    {
      "q": "User toàn cầu upload/download file lớn chậm",
      "a": "<b>S3 Transfer Acceleration</b> (+ multipart upload). Loại Global Accelerator, ElastiCache."
    },
    {
      "q": "Chỉ cần đọc <b>N byte đầu</b> (header/metadata) của rất nhiều object lớn",
      "a": "<b>Byte-Range Fetch</b>. Loại đọc toàn bộ file, RDS import từ S3, “S3 Select Byte Range Fetch parameter”."
    },
    {
      "q": "Không bucket nào trong account được public",
      "a": "<b>Block Public Access ở mức account</b>."
    },
    {
      "q": "Nhiều service dùng chung một bucket, mỗi service chỉ được vào prefix của mình",
      "a": "<b>S3 Access Points</b>. Loại Macie."
    },
    {
      "q": "EC2 trong private subnet đọc/ghi S3 không qua internet",
      "a": "<b>Gateway Endpoint</b>. Loại S3 Access Point, NAT Gateway."
    },
    {"q": "Chia sẻ file riêng tư tạm thời", "a": "<b>Pre-signed URL</b>."},
    {"q": "Chỉ cho truy cập S3 qua CloudFront", "a": "<b>OAC + bucket policy</b>."},
    {
      "q": "Website trên S3 có phí data transfer out cao",
      "a": "đặt <b>CloudFront</b> phía trước. Loại S3 Batch Operations (không liên quan đến phân phối nội dung hay giảm phí truyền dữ liệu)."
    },
    {"q": "Cần audit việc dùng key mã hóa", "a": "<b>SSE-KMS</b>."},
    {
      "q": "Thuật toán mã hóa riêng của công ty, hoặc AWS không được thấy dữ liệu gốc",
      "a": "<b>Client-side encryption</b>."
    },
    {"q": "Mỗi object một key mã hóa riêng, ít vận hành nhất", "a": "<b>SSE-S3</b>."},
    {
      "q": "Đáp án “dùng encryption context của SSE-KMS để sinh key cho từng object”",
      "a": "sai."
    },
    {
      "q": "SSE-KMS làm phí request KMS tăng cao, vẫn phải dùng KMS",
      "a": "<b>S3 Bucket Key</b>. Loại SSE-S3, VPC endpoint, client-side với key trong metadata."
    },
    {
      "q": "Không ai được sửa/xóa trong N năm, kể cả root (quy định pháp lý)",
      "a": "<b>Object Lock Compliance</b>."
    },
    {
      "q": "Chống xóa nhưng admin có quyền đặc biệt vẫn xóa được",
      "a": "<b>Object Lock Governance</b>."
    },
    {
      "q": "Glacier + “enforce compliance controls” (WORM)",
      "a": "<b>Glacier Vault Lock policy</b>. Loại S3 ACL, Lifecycle policy."
    },
    {
      "q": "Bật CRR",
      "a": "phải có <b>bucket đích ở Region khác</b> và versioning ở cả hai. Đáp án chỉ “bật CRR trên bucket hiện có” → sai."
    },
    {"q": "Bật replication nhưng object cũ không được copy", "a": "<b>S3 Batch Replication</b>."},
    {
      "q": "Copy một lần cỡ PB giữa 2 bucket ở 2 Region",
      "a": "<b>aws s3 sync</b> hoặc <b>S3 Batch Replication</b>. Loại Transfer Acceleration (chỉ tăng tốc giữa client và bucket, không copy từ bucket sang bucket), S3 console, Snowball (dùng để chở dữ liệu từ on-premises vào AWS, không dùng để chuyển giữa các Region)."
    },
    {
      "q": "Liệt kê bucket chưa bật versioning/mã hóa trên mọi Region và account, ít vận hành nhất",
      "a": "<b>S3 Storage Lens</b> (advanced metrics). Loại CloudTrail + EventBridge + Lambda (chỉ bắt các thay đổi mới, không cho biết trạng thái hiện tại của các bucket), IAM Access Analyzer, Multi-Region Access Point (không dùng để kiểm tra cấu hình của bucket)."
    },
    {
      "q": "Đề hỏi kích thước tối đa của một object",
      "a": "<b>5 TB</b>. Thực tế từ 12/2025 đã là 50 TB, nhưng đề thi có thể vẫn dùng số 5 TB."
    },
    {
      "q": "Upload file trên 5 GB lên S3",
      "a": "bắt buộc <b>Multipart Upload</b> (nên dùng từ 100 MB trở lên)."
    },
    {
      "q": "Cần file share thật cho nhiều máy (Windows, file locking, NTFS permission, POSIX đầy đủ)",
      "a": "<b>EFS</b> hoặc <b>FSx</b>. Loại Mountpoint for Amazon S3."
    },
    {
      "q": "Máy on-premises cần truy cập S3 qua file share có cache cục bộ",
      "a": "<b>S3 File Gateway</b>. Loại Mountpoint for Amazon S3 (chỉ là client trên từng máy Linux/EC2)."
    },
    {
      "q": "Cần WORM cho dữ liệu nằm trong bucket S3",
      "a": "<b>Object Lock</b>. Glacier Vault Lock chỉ dành cho vault của Glacier."
    }
  ],
  "compare": [
    {"name": "EBS", "diff": "Block storage gắn với 1 EC2 trong 1 AZ, dùng làm ổ đĩa."},
    {"name": "EFS", "diff": "File system NFS dùng chung cho nhiều EC2 Linux."}
  ]
});
