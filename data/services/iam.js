// IAM & Organizations — AWS Identity and Access Management / AWS Organizations. Schema: xem data/README.md
SAA.add("service", {
  "id": "iam",
  "name": "IAM & Organizations",
  "fullName": "AWS Identity and Access Management / AWS Organizations",
  "priority": 3,
  "summary": "IAM là dịch vụ quản lý danh tính và phân quyền trên AWS: xác định ai (người, ứng dụng, dịch vụ) được làm gì trên tài nguyên nào. AWS Organizations cùng các dịch vụ đi kèm (Control Tower, RAM, IAM Identity Center, Directory Service) mở rộng việc quản lý đó ra nhiều account.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "IAM",
          "text": "<b>Identity and Access Management</b>: dịch vụ của AWS dùng để tạo danh tính (identity) và quy định mỗi danh tính được làm gì trên tài nguyên nào. Mọi lời gọi API tới AWS đều được IAM kiểm tra trước khi thực hiện.",
          "list": [
            "IAM là dịch vụ <b>global</b>: user, group, role, policy dùng chung cho mọi Region của account.",
            "Bốn thành phần chính: <b>User, Group, Role, Policy</b>."
          ]
        },
        {
          "label": "Authentication và authorization",
          "text": "Hai bước kiểm tra nối tiếp nhau của mọi request gửi tới AWS.",
          "children": [
            {
              "label": "Authentication",
              "text": "<b>Xác thực</b>: bước trả lời câu hỏi \"bạn là ai\", bằng cách kiểm tra credential (password, access key, token) mà người gọi đưa ra."
            },
            {
              "label": "Authorization",
              "text": "<b>Phân quyền</b>: bước trả lời câu hỏi \"bạn được làm gì\", bằng cách đối chiếu request với các policy liên quan. Xác thực thành công không có nghĩa là có quyền."
            }
          ]
        },
        {
          "label": "Principal",
          "text": "<b>Thực thể gửi request tới AWS</b> và được xác thực: root user, IAM user, IAM role (kể cả role do một dịch vụ AWS hay người dùng federation đang dùng), hoặc một dịch vụ AWS. Trong policy, trường Principal chỉ ra policy áp dụng cho ai."
        },
        {
          "label": "Root user",
          "text": "<b>Danh tính gốc của account</b>, được tạo cùng lúc với account và đăng nhập bằng email đăng ký. Root user có toàn quyền trên account và không bị IAM policy giới hạn.",
          "list": [
            "Không dùng root user cho công việc hằng ngày; bật MFA cho root user."
          ]
        },
        {
          "label": "Credential",
          "text": "<b>Thông tin dùng để chứng minh danh tính</b> khi đăng nhập hoặc gọi API.",
          "children": [
            {
              "label": "Password",
              "text": "Mật khẩu dùng để đăng nhập AWS Management Console (giao diện web)."
            },
            {
              "label": "Access key",
              "text": "Cặp <b>access key ID + secret access key</b> của một IAM user, dùng để gọi API bằng CLI hoặc SDK. Đây là credential <b>dài hạn</b>: không tự hết hạn, nên bị lộ thì dùng được cho tới khi bị thu hồi."
            },
            {
              "label": "Temporary credential",
              "text": "Credential <b>tạm thời</b> gồm access key ID, secret access key và session token, <b>tự hết hạn</b> sau một khoảng thời gian. Do STS cấp khi một principal assume role."
            },
            {
              "label": "MFA",
              "text": "<b>Multi-Factor Authentication</b> (xác thực nhiều yếu tố): ngoài password, người đăng nhập phải nhập thêm mã từ một thiết bị riêng. Best practice là bật MFA."
            }
          ]
        },
        {
          "label": "Least privilege",
          "text": "<b>Nguyên tắc quyền tối thiểu</b>: chỉ cấp đúng những quyền cần cho công việc, không cấp dư. Đây là best practice nền tảng của IAM."
        }
      ]
    },
    {
      "title": "User, Group và Role",
      "items": [
        {
          "label": "IAM User",
          "text": "<b>Danh tính đại diện cho một người hoặc một ứng dụng</b> cụ thể trong account, có credential dài hạn riêng (password để vào console, access key để gọi API). User mới tạo chưa có quyền gì cho tới khi được gắn policy."
        },
        {
          "label": "IAM Group",
          "text": "<b>Tập hợp các IAM user</b>, dùng để gắn policy chung: mọi user trong group nhận quyền của group, nên đổi quyền cho nhiều user chỉ cần sửa group.",
          "list": [
            "Group <b>không lồng nhau</b> (group không chứa group).",
            "Group <b>không làm Principal</b> trong resource-based policy được, vì group không phải là danh tính dùng để đăng nhập."
          ]
        },
        {
          "label": "IAM Role",
          "text": "<b>Danh tính có quyền nhưng không có credential dài hạn</b> và không thuộc về riêng một người nào. Ai được phép thì <b>assume</b> (đảm nhận) role và nhận credential tạm thời do STS cấp.",
          "list": [
            "Role dùng để cấp quyền cho <b>dịch vụ AWS</b> (EC2, Lambda...), cho truy cập <b>cross-account</b> (principal ở account khác) và cho <b>federation</b> (người dùng đăng nhập từ hệ thống bên ngoài).",
            "Role có 2 loại policy: <b>trust policy</b> và <b>permission policy</b>."
          ],
          "children": [
            {
              "label": "Trust policy",
              "text": "Policy gắn trên role, quy định <b>ai được assume role</b>. Ví dụ: Principal là ec2.amazonaws.com nghĩa là dịch vụ EC2 được assume role này."
            },
            {
              "label": "Permission policy",
              "text": "Policy gắn trên role, quy định <b>role được làm gì</b> sau khi được assume."
            },
            {
              "label": "Service role",
              "text": "Role <b>do bạn tạo và tự sửa được</b>, để một dịch vụ AWS (ví dụ EC2, Lambda) assume và thay mặt bạn gọi dịch vụ khác. Service role cho EC2 có trust với <b>dịch vụ EC2</b>, không phải với từng instance, nên trust policy không chứa instance cụ thể nào."
            },
            {
              "label": "Instance profile",
              "text": "<b>Vỏ bọc chứa một role</b> để gắn role đó vào EC2 instance: instance không gắn role trực tiếp mà gắn instance profile. Instance profile chứa <b>đúng 1 role</b>, nên mỗi instance chỉ có 1 role. Tạo role cho EC2 trên Console thì instance profile cùng tên được tạo tự động. Ứng dụng chạy trên instance tự nhận credential tạm thời của role, không cần lưu access key trên máy."
            },
            {
              "label": "Service-linked role",
              "text": "Role <b>do chính dịch vụ AWS định nghĩa sẵn</b>, chỉ dịch vụ đó assume được. Người dùng không tự sửa policy hay thêm điều kiện vào role này."
            },
            {
              "type": "table",
              "label": "So sánh service role và service-linked role",
              "columns": ["Tiêu chí", "Service role", "Service-linked role"],
              "rows": [
                ["Ai định nghĩa", "Bạn tự tạo", "Dịch vụ AWS định nghĩa sẵn"],
                ["Ai assume được", "Dịch vụ được ghi trong trust policy (ví dụ EC2, Lambda)", "Chỉ dịch vụ sở hữu role"],
                ["Sửa policy", "Tự sửa được", "Không sửa được, không thêm được điều kiện"],
                ["SCP", "Chịu giới hạn của SCP", "<b>Không</b> bị SCP ảnh hưởng"]
              ]
            }
          ]
        },
        {
          "label": "STS",
          "text": "<b>Security Token Service</b>: dịch vụ cấp <b>credential tạm thời</b> cho principal khi assume role.",
          "children": [
            {
              "label": "AssumeRole",
              "text": "API của STS: principal gọi AssumeRole trên một role, nếu trust policy của role cho phép thì STS trả về credential tạm thời mang quyền của role đó."
            },
            {
              "label": "Cross-account access",
              "text": "Truy cập tài nguyên <b>ở account khác</b>. Cách phổ biến là account sở hữu tài nguyên tạo một role có trust policy tin account kia; principal ở account kia assume role đó để làm việc. Cách còn lại là dùng resource-based policy trên chính tài nguyên."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh IAM User, Group và Role",
          "columns": ["Tiêu chí", "IAM User", "IAM Group", "IAM Role"],
          "rows": [
            ["Bản chất", "Danh tính của một người hoặc ứng dụng", "Tập hợp user", "Danh tính được assume khi cần"],
            ["Credential", "Dài hạn (password, access key)", "Không có", "Tạm thời, do STS cấp"],
            ["Gắn policy", "Được", "Được, áp dụng cho mọi user trong group", "Được (permission policy), kèm trust policy"],
            ["Làm Principal trong resource-based policy", "Được", "<b>Không</b>", "Được"],
            ["Gắn Permission Boundary", "Được", "<b>Không</b>", "Được"]
          ]
        }
      ]
    },
    {
      "title": "Policy",
      "items": [
        {
          "label": "Policy",
          "text": "<b>Tài liệu JSON mô tả quyền</b>: cho phép hoặc từ chối những hành động nào trên những tài nguyên nào, trong điều kiện nào. Policy gồm một hoặc nhiều statement.",
          "list": [
            "<b>Effect</b>: Allow hoặc Deny.",
            "<b>Action</b>: lời gọi API được nói tới, ví dụ s3:GetObject.",
            "<b>Resource</b>: tài nguyên mà statement áp dụng, viết bằng ARN.",
            "<b>Condition</b>: điều kiện để statement có hiệu lực (tùy chọn).",
            "<b>Principal</b>: ai được áp dụng; chỉ có trong resource-based policy."
          ]
        },
        {
          "label": "Identity-based policy",
          "text": "Policy <b>gắn vào danh tính</b> (user, group, role), quy định danh tính đó được làm gì. Policy loại này không có trường Principal vì principal chính là danh tính được gắn.",
          "children": [
            {
              "label": "Managed policy",
              "text": "Policy tồn tại <b>độc lập</b>, gắn được vào nhiều user, group, role. Gồm <b>AWS managed policy</b> (AWS tạo sẵn, ví dụ AdministratorAccess) và <b>customer managed policy</b> (bạn tự tạo)."
            },
            {
              "label": "Inline policy",
              "text": "Policy <b>nhúng thẳng</b> vào đúng một user, group hoặc role; xóa danh tính đó thì policy mất theo."
            }
          ]
        },
        {
          "label": "Resource-based policy",
          "text": "Policy <b>gắn vào tài nguyên</b> (S3 bucket, SQS queue, KMS key...), quy định <b>principal nào</b> được làm gì trên tài nguyên đó. Principal có thể thuộc account khác.",
          "list": [
            "Bản thân IAM chỉ hỗ trợ <b>một</b> loại resource-based policy là <b>role trust policy</b>, vì role vừa là identity vừa là resource.",
            "Các loại policy khác của IAM không phải resource-based: Permission Boundary là managed policy gắn vào user/role (phía identity); SCP là policy của Organizations."
          ]
        },
        {
          "type": "table",
          "label": "So sánh identity-based policy và resource-based policy",
          "columns": ["Tiêu chí", "Identity-based policy", "Resource-based policy"],
          "rows": [
            ["Gắn vào", "User, group, role", "Tài nguyên (S3 bucket, SQS queue, KMS key, IAM role...)"],
            ["Trường Principal", "Không có", "Bắt buộc có"],
            ["Trả lời câu hỏi", "Danh tính này được làm gì", "Ai được làm gì trên tài nguyên này"],
            ["Cấp quyền cho account khác", "Không tự làm được, cần thêm role hoặc resource-based policy ở account kia", "Làm được, ghi principal của account khác vào Principal"],
            ["Ví dụ", "Policy gắn vào IAM user, permission policy của role", "S3 bucket policy, role trust policy"]
          ]
        },
        {
          "label": "ACL",
          "text": "<b>Access Control List</b>: cơ chế cấp quyền kiểu cũ, không viết bằng JSON policy. ACL (ví dụ ACL của S3) chỉ dùng để cấp quyền cho principal ở <b>account khác</b>."
        },
        {
          "label": "Permission Boundary",
          "text": "<b>Managed policy dùng làm trần quyền</b> cho một user hoặc role: danh tính đó không thể có quyền vượt quá boundary, dù identity-based policy cho phép nhiều hơn.",
          "list": [
            "Quyền thực tế = <b>giao</b> của identity policy và boundary.",
            "Boundary chỉ <b>giới hạn</b>, <b>không cấp</b> quyền.",
            "Chỉ gán được cho <b>user hoặc role</b>, <b>không gán cho IAM Group</b>.",
            "Thường dùng để chống developer tự leo thang quyền: bắt buộc mọi user/role do developer tạo phải gắn boundary. Một Deny policy gắn thẳng cho developer không đạt được việc này, vì developer có quyền IAM vẫn tự gỡ được policy đó."
          ]
        }
      ]
    },
    {
      "title": "Đánh giá quyền",
      "items": [
        {
          "label": "Thứ tự ưu tiên",
          "text": "Khi một request tới, AWS gom mọi policy liên quan và quyết định theo thứ tự: <b>Explicit Deny</b> > Explicit Allow > Implicit Deny.",
          "children": [
            {
              "label": "Explicit Deny",
              "text": "Một statement có Effect là <b>Deny</b> khớp với request. Explicit Deny <b>luôn thắng</b>, bất kể có bao nhiêu Allow ở các policy khác."
            },
            {
              "label": "Explicit Allow",
              "text": "Một statement có Effect là <b>Allow</b> khớp với request. Request được phép nếu có Allow và không có Explicit Deny nào."
            },
            {
              "label": "Implicit Deny",
              "text": "Trạng thái <b>mặc định</b>: không có statement nào Allow thì request bị từ chối, dù không có Deny nào được viết ra."
            }
          ]
        },
        {
          "label": "Cùng account và khác account",
          "text": "Cách kết hợp identity-based policy và resource-based policy phụ thuộc vào việc principal và tài nguyên có nằm chung account hay không.",
          "list": [
            "<b>Cùng account:</b> identity policy <b>hoặc</b> resource policy cho phép là đủ.",
            "<b>Khác account:</b> phải cho phép ở <b>cả hai</b> phía (IAM policy bên A và resource/bucket policy bên B)."
          ]
        }
      ]
    },
    {
      "title": "Viết policy: Resource và Condition",
      "items": [
        {
          "label": "ARN",
          "text": "<b>Amazon Resource Name</b>: tên định danh duy nhất của một tài nguyên AWS, dùng trong trường Resource và Principal của policy. Ví dụ arn:aws:s3:::mybucket.",
          "children": [
            {
              "label": "Resource ARN trong S3 policy",
              "text": "Trong policy của S3, ARN của bucket và ARN của object là hai Resource khác nhau.",
              "list": [
                "Action cấp bucket (s3:ListBucket) đi với <b>arn:aws:s3:::mybucket</b> (không có /).",
                "Action cấp object (s3:GetObject, PutObject, DeleteObject) đi với <b>arn:aws:s3:::mybucket/*</b>.",
                "Quyền read-only đầy đủ cần 2 statement với 2 Resource khác nhau."
              ]
            }
          ]
        },
        {
          "label": "Condition",
          "text": "Phần của statement nêu <b>điều kiện</b> để statement có hiệu lực, dạng operator (ví dụ StringEquals, IpAddress) + condition key + giá trị.",
          "list": [
            "Nhiều operator/key trong cùng một Condition block kết hợp theo <b>AND</b>.",
            "Nhiều giá trị trong cùng một key kết hợp theo <b>OR</b>.",
            "Ví dụ: <b>IpAddress</b> aws:SourceIp 54.240.143.0/24 + <b>NotIpAddress</b> aws:SourceIp 54.240.143.188/32 = cả dải CIDR <b>trừ một IP</b>."
          ],
          "children": [
            {
              "type": "table",
              "label": "Global condition key hay gặp",
              "note": "Global condition key là key bắt đầu bằng aws:, dùng được cho mọi dịch vụ. Mẫu \"Deny + StringNotEquals region X\" nghĩa là chỉ cho phép ở region X.",
              "columns": ["Condition key", "Ý nghĩa", "Ví dụ dùng"],
              "rows": [
                ["aws:RequestedRegion", "Region <b>đích</b> của API call (nơi tài nguyên được tạo), không phải vị trí người gọi.", "SCP/IAM chỉ cho tạo tài nguyên ở một số region."],
                ["aws:SourceIp", "IP public của <b>người gọi API</b>, không phải IP của EC2 hay tài nguyên.", "Chỉ cho gọi API từ dải IP công ty. Request đi qua VPC endpoint thì không mang SourceIp public."],
                ["aws:SourceVpce / aws:SourceVpc", "VPC endpoint hoặc VPC mà request đi qua.", "Bucket policy chỉ cho truy cập qua VPC endpoint."],
                ["aws:PrincipalOrgID", "Organization của principal gọi API.", "Cho mọi account trong Organization truy cập mà không liệt kê từng account."],
                ["aws:SecureTransport", "Request có dùng HTTPS hay không.", "Deny khi false để bắt buộc mã hóa đường truyền."],
                ["aws:MultiFactorAuthPresent", "Người gọi đã xác thực MFA hay chưa.", "Bắt buộc MFA cho thao tác nhạy cảm."]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Rà soát quyền",
      "items": [
        {
          "label": "IAM Access Analyzer",
          "text": "Công cụ <b>phân tích resource-based policy</b> để tìm tài nguyên đang bị truy cập được từ <b>ngoài account/Organization</b> hoặc public.",
          "list": [
            "Dùng automated reasoning (suy luận tự động bằng logic toán học) trên policy của S3, IAM role, KMS key, SQS, SNS, Lambda, Secrets Manager...",
            "<b>Zone of trust</b> là phạm vi được coi là tin cậy (account hoặc Organization); truy cập từ ngoài phạm vi này được báo thành finding.",
            "Có thêm policy validation (kiểm tra policy), phát hiện unused access (quyền không dùng), sinh policy từ CloudTrail."
          ]
        },
        {
          "label": "IAM Access Advisor",
          "text": "Tính năng cho xem <b>service last accessed</b>: mỗi user/role đã dùng dịch vụ nào và lần cuối là khi nào. Dùng để gỡ quyền không dùng theo least privilege. Access Advisor không phân tích truy cập từ bên ngoài."
        },
        {
          "type": "table",
          "label": "So sánh Access Analyzer và Access Advisor",
          "columns": ["Tiêu chí", "IAM Access Analyzer", "IAM Access Advisor"],
          "rows": [
            ["Nhìn vào", "Resource-based policy của tài nguyên", "Lịch sử dùng dịch vụ của user/role"],
            ["Trả lời câu hỏi", "Tài nguyên nào đang mở cho bên ngoài account/Organization hoặc public", "Quyền nào đã cấp nhưng không được dùng"],
            ["Phân tích truy cập từ bên ngoài", "Có", "Không"]
          ]
        }
      ]
    },
    {
      "title": "AWS Organizations",
      "items": [
        {
          "label": "Organizations",
          "text": "Dịch vụ <b>quản lý nhiều AWS account như một tổ chức</b>: gom account theo OU, áp policy chung và gộp hóa đơn (consolidated billing).",
          "children": [
            {
              "label": "Management account",
              "text": "<b>Account tạo ra Organization</b>, trả hóa đơn cho cả tổ chức và quản lý các account còn lại. SCP không ảnh hưởng tới account này."
            },
            {
              "label": "Member account",
              "text": "Mọi account còn lại trong Organization. Mỗi account chỉ thuộc một Organization."
            },
            {
              "label": "OU",
              "text": "<b>Organizational Unit</b>: nhóm chứa account (và chứa được OU con) để áp policy chung, ví dụ OU Dev, OU Prod. Policy gắn ở OU áp dụng cho mọi account bên dưới."
            },
            {
              "label": "Consolidated billing",
              "text": "<b>Gộp hóa đơn</b> của mọi account về management account."
            },
            {
              "label": "Feature set",
              "text": "Organization chạy ở một trong hai chế độ: <b>consolidated billing</b> (chỉ gộp hóa đơn) hoặc <b>all features</b> (thêm các loại policy như SCP, Tag Policy). SCP chỉ dùng được khi bật all features."
            }
          ]
        },
        {
          "label": "SCP (Service Control Policy)",
          "text": "<b>Policy của Organizations đặt trần quyền</b> cho cả một account hoặc OU: quy định tối đa những gì các principal trong account đó được làm.",
          "list": [
            "SCP áp dụng cả <b>root user</b> của account thành viên. SCP không tự cấp quyền.",
            "<b>Quyền thực tế = IAM allow ∩ SCP allow</b>: IAM cho phép nhưng SCP không cho phép hoặc deny thì vẫn bị chặn.",
            "Bị chặn ở bất kỳ OU nào phía trên thì account bên dưới không dùng được, kể cả khi user có AdministratorAccess.",
            "SCP <b>không ảnh hưởng service-linked role</b>, và cũng <b>không ảnh hưởng management account</b>.",
            "SCP cần Organizations bật <b>all features</b> (không dùng được nếu chỉ có consolidated billing)."
          ],
          "children": [
            {
              "label": "SCP bắt buộc gắn tag",
              "text": "Một mẫu SCP hay dùng: Deny ec2:RunInstances khi điều kiện <b>aws:RequestTag/&lt;key&gt;</b> là Null (request không kèm tag), cộng Deny <b>ec2:DeleteTags</b> để không gỡ được tag."
            }
          ]
        },
        {
          "label": "Tag Policy",
          "text": "<b>Policy của Organizations dùng để chuẩn hóa tag</b>: quy định tag key và các giá trị hợp lệ (ví dụ dataClassification chỉ được là confidential|public), gắn vào OU.",
          "list": [
            "Chủ yếu để báo cáo tài nguyên có tag sai.",
            "<b>Không chặn</b> việc tạo tài nguyên thiếu tag; việc chặn thuộc về SCP."
          ]
        },
        {
          "type": "table",
          "label": "So sánh SCP, Permission Boundary và identity-based policy",
          "columns": ["Tiêu chí", "SCP", "Permission Boundary", "Identity-based policy"],
          "rows": [
            ["Thuộc dịch vụ", "Organizations", "IAM", "IAM"],
            ["Gắn vào", "Account hoặc OU", "Một user hoặc role", "User, group, role"],
            ["Cấp quyền", "Không, chỉ đặt trần", "Không, chỉ đặt trần", "Có"],
            ["Giới hạn được root user của member account", "Có", "Không", "Không"]
          ]
        }
      ]
    },
    {
      "title": "Thiết lập và vận hành multi-account",
      "items": [
        {
          "label": "Control Tower",
          "text": "Dịch vụ <b>thiết lập và quản trị môi trường multi-account theo best practice</b>, chạy trên nền Organizations.",
          "children": [
            {
              "label": "Landing zone",
              "text": "Môi trường multi-account đã được cấu hình sẵn theo best practice (cấu trúc OU, logging, bảo mật) mà Control Tower dựng lên."
            },
            {
              "label": "Account Factory",
              "text": "Tính năng <b>tạo account mới</b> theo mẫu chuẩn của Control Tower."
            },
            {
              "label": "Guardrails / controls",
              "text": "Các quy tắc quản trị Control Tower tự áp lên account. Có hai loại: <b>preventive</b> (ngăn chặn, thực hiện bằng SCP) và <b>detective</b> (phát hiện vi phạm, thực hiện bằng Config rules)."
            },
            {
              "label": "Account Log Archive và Audit",
              "text": "Hai account dùng chung do Control Tower tạo: Control Tower tự bật CloudTrail và gom log về account <b>Log Archive</b>/<b>Audit</b>."
            }
          ]
        },
        {
          "label": "Resource Access Manager (RAM)",
          "text": "Dịch vụ <b>chia sẻ tài nguyên giữa các account</b> (subnet, Transit Gateway...), để nhiều account dùng chung một tài nguyên thay vì mỗi account tạo riêng."
        },
        {
          "label": "Root email và alternate contacts",
          "text": "Hai nơi AWS gửi thông báo quan trọng về account: <b>email của root user</b> và các <b>alternate contacts</b> (liên hệ thay thế).",
          "list": [
            "Alternate contacts có 3 loại: <b>Billing, Operations, Security</b>.",
            "Best practice: email root là <b>alias/distribution list</b> về hộp thư chung có người theo dõi (không gắn với một cá nhân); mỗi alternate contact trỏ tới distribution list của team phụ trách.",
            "Management account của Organizations quản lý được alternate contacts của mọi member account."
          ]
        }
      ]
    },
    {
      "title": "Đăng nhập tập trung và Active Directory",
      "items": [
        {
          "label": "Federation",
          "text": "Cơ chế cho người dùng <b>đăng nhập bằng tài khoản ở hệ thống bên ngoài</b> rồi nhận quyền trên AWS thông qua IAM role, không cần tạo IAM user cho từng người.",
          "children": [
            {
              "label": "Identity provider (IdP)",
              "text": "<b>Hệ thống bên ngoài giữ tài khoản và xác thực người dùng</b>, ví dụ Active Directory, Okta, Entra ID. AWS tin kết quả xác thực của IdP."
            },
            {
              "label": "SAML 2.0",
              "text": "Chuẩn trao đổi thông tin xác thực giữa IdP và AWS, thường dùng với IdP của doanh nghiệp. Người dùng đăng nhập ở IdP, nhận SAML assertion (bản xác nhận đã đăng nhập), rồi đổi lấy credential tạm thời của một role."
            },
            {
              "label": "SSO",
              "text": "<b>Single Sign-On</b> (đăng nhập một lần): người dùng đăng nhập một lần rồi vào được nhiều account và ứng dụng mà không phải đăng nhập lại."
            }
          ]
        },
        {
          "label": "IAM Identity Center",
          "text": "Dịch vụ <b>đăng nhập một lần cho nhiều AWS account</b> (trước đây là AWS SSO). Tích hợp với AD hoặc IdP bên ngoài (Okta, Entra ID).",
          "children": [
            {
              "label": "Permission set",
              "text": "<b>Tập IAM policy</b> định nghĩa một mức quyền trong Identity Center. Gán <b>group</b> + permission set + account thì Identity Center tự tạo IAM role trong từng account. User đổi team chỉ cần đổi group."
            }
          ]
        },
        {
          "label": "Active Directory (AD)",
          "text": "<b>Dịch vụ thư mục của Microsoft</b> mà doanh nghiệp dùng để lưu tài khoản người dùng, nhóm, máy tính và xác thực đăng nhập trong mạng nội bộ. Workload cần AD để hoạt động gọi là <b>directory-aware workload</b>."
        },
        {
          "label": "AWS Directory Service",
          "text": "Dịch vụ cung cấp <b>Active Directory trên AWS</b>, hoặc nối AWS với AD on-premises. Có 3 loại.",
          "children": [
            {
              "label": "AWS Managed Microsoft AD",
              "text": "<b>Microsoft AD thật do AWS quản lý</b>, chạy Multi-AZ, tạo được <b>trust</b> (quan hệ tin cậy giữa hai domain) với AD on-premises."
            },
            {
              "label": "AD Connector",
              "text": "<b>Proxy chuyển yêu cầu xác thực về AD on-premises</b>. Không lưu dữ liệu directory trên AWS và không chạy được directory-aware workload."
            },
            {
              "label": "Simple AD",
              "text": "<b>Directory độc lập tương thích AD</b>, dựa trên Samba 4. Không có trust, rẻ nhất trong 3 loại, tối đa 5.000 user."
            },
            {
              "type": "table",
              "label": "So sánh 3 loại Directory Service",
              "columns": ["Loại", "Bản chất", "Thường dùng cho"],
              "rows": [
                ["AWS Managed Microsoft AD", "AD thật do AWS quản lý, Multi-AZ, tạo được <b>trust</b> với AD on-premises.", "Chạy <b>directory-aware workload</b> trên AWS (SQL Server, RDS SQL Server, FSx for Windows, WorkSpaces); SSO giữa hai domain; hơn 5.000 user."],
                ["AD Connector", "Proxy chuyển yêu cầu xác thực về AD on-premises, không lưu dữ liệu directory, không chạy workload.", "User on-premises đăng nhập dịch vụ AWS bằng tài khoản AD có sẵn."],
                ["Simple AD", "Dựa trên Samba 4, không có trust, rẻ nhất.", "Tối đa 5.000 user, AD độc lập, không cần tính năng nâng cao."]
              ]
            }
          ]
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Cấp thêm quyền cho một nhóm IAM user (vd 50/200 user cần ghi S3)",
      "a": "<b>IAM Group</b> + policy. Loại gắn policy từng user, sửa bucket policy, MFA."
    },
    {
      "q": "EC2 cần truy cập DynamoDB",
      "a": "IAM <b>service role</b> gắn qua instance profile. Đáp án “thêm EC2 instance vào trust policy” hoặc lưu access key → sai."
    },
    {
      "q": "Cho account B truy cập tài nguyên account A",
      "a": "<b>cross-account IAM Role</b> (hoặc resource-based policy)."
    },
    {
      "q": "Lambda đọc S3 ở account khác",
      "a": "execution role cho phép <b>và</b> bucket policy cho phép role đó."
    },
    {
      "q": "Cấp quyền S3 cho user cả trong lẫn ngoài account bằng một cơ chế",
      "a": "<b>bucket policy</b>. Loại user policy, permission boundary."
    },
    {
      "q": "Hỏi “resource-based policy duy nhất mà IAM hỗ trợ”",
      "a": "<b>role trust policy</b>. Loại Permissions boundary, SCP, ACL."
    },
    {
      "q": "Dev được tạo role/user nhưng không vượt quá quyền nhất định, chống tự leo thang quyền",
      "a": "<b>Permission Boundary</b> trên từng user/role. Loại boundary trên group, SCP khi đề không nhắc Organizations, Deny policy gắn vào dev."
    },
    {
      "q": "Tìm S3/role/KMS key bị share ra account ngoài hoặc public",
      "a": "<b>IAM Access Analyzer</b>. Loại Access Advisor, Inspector, Config."
    },
    {
      "q": "Đọc policy có aws:RequestedRegion / aws:SourceIp",
      "a": "region <b>đích</b> của tài nguyên / IP của <b>người gọi API</b>."
    },
    {
      "q": "Condition có IpAddress một dải /24 + NotIpAddress một /32",
      "a": "cho phép cả dải <b>trừ một IP</b> (AND)."
    },
    {"q": "Cấm mọi account trong OU dùng một region hoặc dịch vụ", "a": "<b>SCP</b>."},
    {
      "q": "IAM cho phép nhưng SCP không cho phép",
      "a": "<b>bị chặn</b>. SCP áp dụng cả root của member account, <b>không</b> áp dụng service-linked role."
    },
    {"text": "Không gắn IAM policy để giới hạn root user được. Root của member account chỉ bị giới hạn bằng SCP."},
    {
      "q": "Chặn root của member account tắt CloudTrail",
      "a": "<b>SCP</b> deny cloudtrail:StopLogging/DeleteTrail/UpdateTrail. IAM policy → sai."
    },
    {
      "q": "Bắt buộc mọi EC2 trong các OU có tag phân loại, không được xóa tag, ít vận hành",
      "a": "<b>SCP + Tag Policy</b>. Loại Permission Boundary, Config + remediation, Lambda quét theo lịch."
    },
    {"q": "Tạo và quản lý nhiều account theo chuẩn, ít công sức", "a": "<b>Control Tower</b>."},
    {
      "q": "Tách dev/test/prod nhiều account, mạng quản lý tập trung, tự ép guardrail/logging cho account mới",
      "a": "<b>Control Tower</b> + VPC tập trung, <b>chia sẻ subnet qua RAM</b>. Loại Organizations + SCP làm tay, mỗi account một VPC riêng."
    },
    {
      "q": "Cảnh báo quan trọng bị lỡ vì chỉ gửi tới email root",
      "a": "email root là <b>alias về hộp thư chung</b> + <b>alternate contacts</b> bằng distribution list. Loại gắn cho một cá nhân, “IAM notification settings”, tự dựng chuyển tiếp email."
    },
    {
      "q": "Nhân viên đăng nhập bằng tài khoản Active Directory của công ty",
      "a": "<b>IAM Identity Center</b> hoặc SAML federation."
    },
    {
      "q": "Nhiều team cần quyền khác nhau, least privilege, đã dùng Identity Center",
      "a": "<b>permission sets</b> gán cho <b>group</b>. Loại IAM user riêng + xoay key, SAML + inline policy gán tay, chỉ dùng SCP."
    },
    {
      "q": "SSO nhiều account, user/group vẫn quản lý ở AD on-premises",
      "a": "<b>IAM Identity Center</b> + <b>AWS Managed Microsoft AD</b> (two-way trust) hoặc AD Connector. Loại tạo user + script đồng bộ, Cognito, OpenLDAP trên EC2."
    },
    {
      "q": "Đề có “trust relationship” với AD on-premises hoặc “directory-aware workloads”",
      "a": "<b>AWS Managed Microsoft AD</b>. Chỉ đăng nhập bằng AD có sẵn → <b>AD Connector</b>. Rẻ, tối đa 5.000 user → <b>Simple AD</b>."
    }
  ],
  "compare": [
    {
      "name": "Cognito",
      "diff": "Danh tính cho người dùng cuối của ứng dụng, không phải nhân viên quản trị AWS."
    }
  ]
});
