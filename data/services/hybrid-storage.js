// Storage Gateway, DataSync & Snow — AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family. Schema: xem data/README.md
SAA.add("service", {
  "id": "hybrid-storage",
  "name": "Storage Gateway, DataSync & Snow",
  "fullName": "AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family",
  "priority": 2,
  "summary": "Các dịch vụ kết nối lưu trữ on-premises với AWS và di chuyển dữ liệu lớn.",
  "sections": [
    {
      "title": "Storage Gateway: on-premises dùng lâu dài dữ liệu trên AWS",
      "items": [
        {
          "type": "table",
          "label": "Storage Gateway",
          "note": "Cầu nối lâu dài: ứng dụng on-premises dùng giao thức quen thuộc, dữ liệu nằm trên AWS. Chọn loại theo giao thức ứng dụng đang dùng.",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["S3 File Gateway", "Chia sẻ file qua NFS/SMB, mỗi file thành một object trong S3. Cache cục bộ dữ liệu hay dùng.", "Ứng dụng dùng file nhưng muốn lưu trên S3.", "Đọc được object trực tiếp từ S3 và dùng được lifecycle. Khác Mountpoint for S3: Mountpoint chỉ là client chạy trên Linux/EC2, không phải gateway có cache dùng chung cho máy on-premises, không POSIX đầy đủ."],
            ["FSx File Gateway", "Truy cập FSx for Windows qua SMB, có cache cục bộ.", "Văn phòng dùng file share Windows với Active Directory.", "Hiện nay: không nhận khách hàng mới từ 28/10/2024."],
            ["Volume Gateway – Cached", "Ổ đĩa iSCSI. <b>Dữ liệu chính nằm trên AWS</b>, on-premises chỉ giữ phần hay dùng.", "Muốn giảm dung lượng lưu trữ tại chỗ.", "Dữ liệu ít dùng phải tải từ AWS nên chậm hơn."],
            ["Volume Gateway – Stored", "Ổ đĩa iSCSI. <b>Toàn bộ dữ liệu nằm on-premises</b>, sao lưu bất đồng bộ lên AWS thành EBS snapshot.", "Cần độ trễ thấp với toàn bộ dữ liệu, dùng AWS làm backup/DR.", "Không giảm được dung lượng tại chỗ."],
            ["Tape Gateway", "Giả lập thư viện băng từ (VTL), lưu băng ảo vào S3 và Glacier.", "Thay băng từ mà giữ nguyên phần mềm backup.", "Chỉ dùng cho backup, không phải lưu trữ file hằng ngày."]
          ]
        }
      ]
    },
    {
      "title": "DataSync: di chuyển và đồng bộ online",
      "items": [
        {
          "label": "DataSync",
          "list": [
            "Đồng bộ và di chuyển dữ liệu online từ NFS/SMB/HDFS sang S3, EFS, FSx; có lập lịch; giữ metadata và quyền file.",
            "Chỉ để di chuyển/đồng bộ, không phục vụ ứng dụng truy cập lâu dài: on-premises cần tiếp tục đọc ghi dữ liệu đã lên S3 thì thêm S3 File Gateway (ngược lại, File Gateway không phải công cụ migrate khối lớn)."
          ]
        },
        {
          "label": "DataSync qua Direct Connect, không đi internet",
          "text": "agent on-premises → private VIF → <b>Interface VPC Endpoint</b> của DataSync → ghi thẳng vào EFS/FSx/S3 theo scheduled task."
        }
      ]
    },
    {
      "title": "Snow Family: chở dữ liệu bằng thiết bị vật lý",
      "items": [
        {
          "label": "Snow Family",
          "text": "<b>Snow Family</b> (Snowball Edge...): thiết bị vật lý chở dữ liệu khi mạng chậm hoặc dữ liệu cỡ hàng chục TB đến PB; có tính năng edge computing (hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; AWS gợi ý DataSync cho chuyển online, AWS Data Transfer Terminal cho chuyển vật lý, Outposts cho edge computing)."
        },
        {
          "label": "Storage Optimized vs Compute Optimized",
          "text": "<b>Snowball Edge Storage Optimized</b> (dung lượng lớn, dùng để chở dữ liệu cỡ TB–PB) khác <b>Compute Optimized</b> (nhiều CPU/GPU, dùng cho edge computing). Chuyển <b>một lần</b> cỡ PB thì Snowball rẻ hơn kéo Direct Connect (đắt, setup mất hơn 1 tháng) hay Site-to-Site VPN (băng thông thấp)."
        },
        {
          "label": "Import vào lớp lưu trữ rẻ",
          "text": "<b>Snowball không import thẳng vào Glacier/Deep Archive.</b> Import vào S3 rồi đặt lifecycle 0 ngày chuyển sang Deep Archive; khi đó chỉ bị tính giá Deep Archive."
        }
      ]
    },
    {
      "title": "Transfer Family: SFTP/FTPS/FTP được quản lý",
      "items": [
        {
          "label": "Transfer Family",
          "list": [
            "Dịch vụ SFTP/FTPS/FTP được quản lý, lưu vào S3 hoặc EFS.",
            "Mỗi user SFTP map tới một <b>IAM role</b> (và logical home directory) để chỉ truy cập đúng bucket/prefix của mình. Backend EFS: phân quyền từng user bằng <b>POSIX UID/GID</b> + IAM role.",
            "Identity provider: service-managed, AWS Directory Service, hoặc custom IdP qua Lambda/API Gateway (nối được Cognito, SAML) → identity federation mà không quản lý server."
          ]
        },
        {
          "label": "Transfer Family endpoint",
          "list": [
            "Public, hoặc VPC (internal, hay internet-facing qua Elastic IP). Đã có Direct Connect/VPN với on-premises → chọn <b>VPC internal</b>. Gắn subnet ở ≥2 AZ để có HA.",
            "<b>Giới hạn IP cho Transfer Family</b>: dùng endpoint kiểu VPC (internet-facing, gắn Elastic IP) + <b>security group</b> chỉ cho IP tin cậy. Public endpoint không gắn được SG."
          ]
        },
        {
          "label": "Transfer Family managed workflows",
          "text": "chuỗi bước tự chạy ngay sau khi upload xong (copy, tag, decrypt, custom step gọi Lambda). Xử lý theo sự kiện, không cần polling."
        }
      ]
    }
  ],
  "tips": [
    {
      "q": "Ứng dụng on-premises vẫn dùng NFS/SMB nhưng muốn lưu trên S3",
      "a": "<b>S3 File Gateway</b>."
    },
    {
      "q": "NAS NFS on-premises hết chỗ, rẻ nhất, tự chuyển dữ liệu ít dùng sang lớp rẻ hơn",
      "a": "<b>S3 File Gateway + S3 Lifecycle</b>. Loại EFS, Volume Gateway."
    },
    {
      "q": "On-premises (render, media) cần truy cập <b>latency thấp, thường xuyên</b> tới dữ liệu đã lên S3, rẻ nhất",
      "a": "<b>S3 File Gateway</b>. Loại Mountpoint for S3, FSx for Lustre + DataSync + VPN."
    },
    {
      "q": "Ổ iSCSI on-premises sắp hết dung lượng, chỉ phần hay dùng cần cache tại chỗ, toàn bộ nằm trên AWS",
      "a": "<b>Volume Gateway Cached</b> (dạng file → S3 File Gateway). Loại Direct Connect, Snowball."
    },
    {
      "q": "Ổ iSCSI on-premises, cần truy cập nhanh <b>toàn bộ</b> dữ liệu và backup lên AWS",
      "a": "<b>Volume Gateway Stored</b>."
    },
    {"q": "Thay hệ thống backup băng từ", "a": "<b>Tape Gateway</b>."},
    {"q": "Chuyển online định kỳ từ NAS on-premises sang EFS/S3", "a": "<b>DataSync</b>."},
    {
      "q": "Chuyển online, tự động vào S3 + EFS + <b>FSx for Windows</b>",
      "a": "<b>DataSync</b>. Loại Transfer Family, S3 File Gateway, Snowball."
    },
    {
      "q": "Migrate online nhanh hàng trăm TB lên S3, <b>sau đó</b> on-premises vẫn cần truy cập/cập nhật",
      "a": "<b>DataSync</b> + <b>S3 File Gateway</b>. Loại chỉ DataSync, File Gateway để migrate, S3 Transfer Acceleration."
    },
    {
      "q": "Đồng bộ NFS on-premises sang EFS hằng ngày qua DX",
      "a": "<b>DataSync</b> + private VIF + Interface Endpoint. Loại đi vòng S3 + Lambda (không cần), “VPC peering endpoint” (không tồn tại khái niệm này)."
    },
    {"q": "Mạng yếu, dữ liệu hàng trăm TB, cần chuyển trong vài tuần", "a": "<b>Snowball</b>."},
    {
      "q": "Chuyển một lần cỡ <b>PB</b>, chi phí thấp nhất",
      "a": "<b>Snowball Edge Storage Optimized</b> → S3 → lifecycle sang Glacier. Loại Direct Connect, Site-to-Site VPN."
    },
    {
      "q": "Dùng Snowball để lưu dài hạn rẻ nhất",
      "a": "import vào S3 + lifecycle sang <b>Deep Archive</b> ngày 0. Đáp án “Snowball target Glacier Vault” → sai."
    },
    {"q": "Đối tác gửi file qua SFTP", "a": "<b>Transfer Family</b>."},
    {
      "q": "Vendor legacy chỉ dùng được SFTP, không đổi workflow, ghi vào S3",
      "a": "<b>Transfer Family</b>. Loại EC2 + OpenSSH, AppFlow."
    },
    {
      "q": "SFTP từ on-premises qua kết nối private, xử lý file ngay khi tới, cần HA",
      "a": "Transfer Family <b>VPC internal endpoint</b> nhiều AZ + S3 + <b>managed workflow</b> gọi Lambda. Loại EventBridge Scheduler, single-AZ, internet-facing."
    },
    {
      "q": "Thay EC2 SFTP + file system dùng chung bằng serverless, IOPS cao, phân quyền kiểu Linux, chặn theo IP",
      "a": "<b>Transfer Family</b> (VPC endpoint + EIP + SG) + <b>EFS</b>. Loại FSx for Lustre, Storage Gateway, WAF (AWS WAF không dùng được cho SFTP, WAF chỉ cho HTTP/HTTPS)."
    }
  ],
  "compare": []
});
