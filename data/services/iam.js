// IAM & Organizations — AWS Identity and Access Management / AWS Organizations. Schema: xem data/README.md
SAA.add("service", {
  "id": "iam",
  "name": "IAM & Organizations",
  "fullName": "AWS Identity and Access Management / AWS Organizations",
  "priority": 3,
  "summary": "Quản lý danh tính và phân quyền. Domain bảo mật chiếm 30% đề thi.",
  "sections": [
    {
      "title": "Nền tảng: identity, role và best practice",
      "items": [
        {
          "label": "Thành phần",
          "text": "<b>User, Group, Role, Policy</b>. Policy là JSON gồm Effect, Action, Resource, Condition."
        },
        {
          "label": "Best practice",
          "text": "<b>Nguyên tắc least privilege.</b> Bật MFA, không dùng root account cho công việc hằng ngày."
        },
        {
          "label": "IAM Group",
          "text": "gom user để gắn policy chung, đổi quyền cho nhiều user chỉ cần sửa group. Group <b>không lồng nhau</b> (group không chứa group) và <b>không làm Principal</b> trong resource-based policy được."
        },
        {
          "label": "Role",
          "list": [
            "<b>Role</b> cấp credential tạm thời (STS) cho dịch vụ AWS, cross-account và federation.",
            "Role có 2 loại policy: <b>trust policy</b> (ai được assume role, ví dụ principal ec2.amazonaws.com) và <b>permission policy</b> (được làm gì).",
            "Service role cho EC2 tự có trust với <b>service EC2</b>, không phải với từng instance, nên không thêm instance cụ thể vào trust policy. Gắn role vào EC2 qua instance profile."
          ]
        },
        {
          "label": "Service-linked role",
          "text": "role do chính AWS service định nghĩa sẵn, chỉ service đó assume được; người dùng không tự sửa policy hay thêm điều kiện. Khác <b>service role</b>: role do bạn tạo và tự sửa, để một service (ví dụ EC2, Lambda) assume."
        }
      ]
    },
    {
      "title": "Đánh giá quyền và rà soát quyền",
      "items": [
        {
          "label": "Thứ tự ưu tiên",
          "text": "<b>Explicit Deny</b> > Explicit Allow > Implicit Deny (mặc định). Explicit Deny luôn thắng."
        },
        {
          "label": "Cùng account / khác account",
          "list": [
            "<b>Cùng account:</b> identity policy <b>hoặc</b> resource policy cho phép là đủ.",
            "<b>Khác account:</b> phải cho phép ở <b>cả hai</b> phía (IAM policy bên A và resource/bucket policy bên B)."
          ]
        },
        {
          "label": "Resource-based policy của IAM",
          "text": "IAM chỉ hỗ trợ <b>một</b> loại resource-based policy là <b>role trust policy</b> (role vừa là identity vừa là resource). Permission Boundary là managed policy gắn vào user/role (phía identity). SCP là policy của Organizations. ACL (S3, VPC...) chỉ dùng cho principal ở account khác."
        },
        {
          "label": "Permission Boundary",
          "list": [
            "Giới hạn quyền tối đa của một user/role. Quyền thực tế = <b>giao</b> của identity policy và boundary.",
            "Chỉ gán được cho <b>user hoặc role</b>, <b>không gán cho IAM Group</b>. Boundary chỉ <b>giới hạn</b>, <b>không cấp</b> quyền.",
            "Dùng để chống dev tự leo thang quyền: bắt buộc user/role do dev tạo phải gắn boundary; còn Deny policy gắn thẳng cho dev thì dev có quyền IAM vẫn tự gỡ được."
          ]
        },
        {
          "label": "IAM Access Analyzer",
          "text": "dùng automated reasoning phân tích resource-based policy (S3, IAM role, KMS key, SQS, SNS, Lambda, Secrets Manager...) để tìm tài nguyên bị truy cập từ <b>ngoài account/Organization</b> (zone of trust) hoặc public. Có thêm policy validation, phát hiện unused access, sinh policy từ CloudTrail."
        },
        {
          "label": "IAM Access Advisor",
          "text": "xem <b>service last accessed</b> của user/role để gỡ quyền không dùng (least privilege). Không phân tích truy cập từ bên ngoài."
        }
      ]
    },
    {
      "title": "Viết policy: Resource và Condition",
      "items": [
        {
          "label": "Resource ARN trong S3 policy",
          "text": "action cấp bucket (s3:ListBucket) đi với <b>arn:aws:s3:::mybucket</b> (không có /); action cấp object (s3:GetObject, PutObject, DeleteObject) đi với <b>arn:aws:s3:::mybucket/*</b>. Read-only đầy đủ cần 2 statement với 2 Resource khác nhau."
        },
        {
          "label": "Logic của Condition",
          "text": "nhiều operator/key trong cùng một Condition block kết hợp theo <b>AND</b>; nhiều giá trị trong cùng một key kết hợp theo <b>OR</b>. Ví dụ <b>IpAddress</b> aws:SourceIp 54.240.143.0/24 + <b>NotIpAddress</b> aws:SourceIp 54.240.143.188/32 = cả dải CIDR <b>trừ một IP</b>."
        },
        {
          "type": "table",
          "label": "Global condition key hay gặp",
          "note": "Mẫu \"Deny + StringNotEquals region X\" nghĩa là chỉ cho phép ở region X.",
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
    },
    {
      "title": "AWS Organizations: SCP và Tag Policy",
      "items": [
        {
          "label": "Organizations",
          "text": "quản lý nhiều account, consolidated billing, gom theo OU."
        },
        {
          "label": "SCP (Service Control Policy)",
          "list": [
            "Giới hạn quyền tối đa cho cả account hoặc OU (áp dụng cả root user của account thành viên); SCP không tự cấp quyền.",
            "<b>Quyền thực tế = IAM allow ∩ SCP allow</b>: IAM cho phép nhưng SCP không cho phép hoặc deny thì vẫn bị chặn. Bị chặn ở bất kỳ OU nào phía trên thì account bên dưới không dùng được, kể cả khi user có AdministratorAccess.",
            "SCP <b>không ảnh hưởng service-linked role</b>, và cũng <b>không ảnh hưởng management account</b>.",
            "SCP cần Organizations bật <b>all features</b> (không dùng được nếu chỉ có consolidated billing)."
          ]
        },
        {
          "label": "Tag Policy",
          "text": "<b>Tag Policy</b> (Organizations): chuẩn hóa tag key/value (vd dataClassification chỉ được là confidential|public), gắn vào OU. Chủ yếu để báo cáo tag sai, <b>không chặn</b> tạo tài nguyên thiếu tag (muốn chặn → SCP)."
        },
        {
          "label": "SCP ép tag",
          "text": "Deny ec2:RunInstances khi điều kiện <b>aws:RequestTag/&lt;key&gt;</b> là Null (request không kèm tag), cộng Deny <b>ec2:DeleteTags</b> để không gỡ được tag."
        }
      ]
    },
    {
      "title": "Thiết lập và vận hành multi-account",
      "items": [
        {
          "label": "Control Tower",
          "text": "thiết lập môi trường multi-account theo best practice (landing zone) trên nền Organizations. Tạo account qua <b>Account Factory</b>, tự áp <b>guardrails/controls</b> (preventive = SCP, detective = Config rules), tự bật CloudTrail và gom log về account <b>Log Archive</b>/<b>Audit</b>."
        },
        {
          "label": "Resource Access Manager (RAM)",
          "text": "chia sẻ tài nguyên (subnet, Transit Gateway...) giữa các account."
        },
        {
          "label": "Root email và Alternate contacts",
          "text": "AWS gửi thông báo quan trọng tới email root và tới <b>alternate contacts</b> (3 loại: <b>Billing, Operations, Security</b>). Best practice: email root là <b>alias/distribution list</b> về hộp thư chung có người theo dõi (không gắn với một cá nhân); mỗi alternate contact trỏ tới distribution list của team phụ trách. Management account của Organizations quản lý được alternate contacts của mọi member account."
        }
      ]
    },
    {
      "title": "Đăng nhập tập trung và Active Directory",
      "items": [
        {
          "label": "IAM Identity Center",
          "list": [
            "<b>IAM Identity Center</b> (trước đây là AWS SSO): đăng nhập một lần cho nhiều account, tích hợp AD hoặc IdP bên ngoài (Okta, Entra ID).",
            "Quyền định nghĩa bằng <b>permission set</b> (tập IAM policy); gán <b>group</b> + permission set + account thì Identity Center tự tạo IAM role trong từng account. User đổi team chỉ cần đổi group."
          ]
        },
        {
          "type": "table",
          "label": "AWS Directory Service",
          "note": "Đề nhắc Active Directory trên AWS thì phân biệt 3 loại này.",
          "columns": ["Loại", "Bản chất", "Dùng khi"],
          "rows": [
            ["AWS Managed Microsoft AD", "AD thật do AWS quản lý, Multi-AZ, tạo được <b>trust</b> với AD on-premises.", "Chạy <b>directory-aware workload</b> trên AWS (SQL Server, RDS SQL Server, FSx for Windows, WorkSpaces); SSO giữa hai domain; hơn 5.000 user."],
            ["AD Connector", "Proxy chuyển yêu cầu xác thực về AD on-premises, không lưu dữ liệu directory, không chạy workload.", "User on-premises đăng nhập dịch vụ AWS bằng tài khoản AD có sẵn."],
            ["Simple AD", "Dựa trên Samba 4, không có trust, rẻ nhất.", "Tối đa 5.000 user, AD độc lập, không cần tính năng nâng cao."]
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
