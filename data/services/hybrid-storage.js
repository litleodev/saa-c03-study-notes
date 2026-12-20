// Storage Gateway, DataSync & Snow — AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family. Schema: xem data/README.md
SAA.add("service", {
  "id": "hybrid-storage",
  "name": "Storage Gateway, DataSync & Snow",
  "fullName": "AWS Storage Gateway / AWS DataSync / AWS Snow Family / AWS Transfer Family",
  "priority": 2,
  "summary": "Nhóm dịch vụ nối hệ thống lưu trữ on-premises (hạ tầng đặt tại chỗ của doanh nghiệp) với AWS và đưa dữ liệu lên AWS. Storage Gateway cho ứng dụng tại chỗ dùng lâu dài dữ liệu đặt trên AWS, DataSync chuyển và đồng bộ dữ liệu qua mạng, Snow Family chở dữ liệu bằng thiết bị vật lý, Transfer Family nhận và gửi file qua SFTP/FTPS/FTP.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "On-premises và hybrid storage",
          "text": "<b>On-premises</b> là hạ tầng (máy chủ, thiết bị lưu trữ) đặt tại data center hoặc văn phòng của chính doanh nghiệp, không phải trên cloud. <b>Hybrid storage</b> là mô hình dùng song song lưu trữ on-premises và lưu trữ trên AWS, có dịch vụ đứng giữa để nối hai bên."
        },
        {
          "label": "Giao thức lưu trữ",
          "text": "Giao thức là bộ quy tắc để ứng dụng nói chuyện với hệ thống lưu trữ qua mạng. Ứng dụng on-premises thường đã viết sẵn cho một giao thức, nên dịch vụ hybrid phải nói đúng giao thức đó.",
          "children": [
            {
              "label": "NFS và SMB",
              "text": "Hai giao thức <b>chia sẻ file</b> qua mạng: client thấy thư mục và file. <b>NFS</b> phổ biến trên Linux/Unix, <b>SMB</b> là giao thức file share của Windows."
            },
            {
              "label": "iSCSI",
              "text": "Giao thức truyền <b>block storage qua mạng IP</b>: client thấy một ổ đĩa thô (volume) rồi tự format, chứ không thấy file share."
            },
            {
              "label": "Băng từ và VTL",
              "text": "<b>Băng từ (tape)</b> là phương tiện backup truyền thống của doanh nghiệp. <b>VTL</b> (Virtual Tape Library) là thư viện băng từ ảo: phần mềm backup tưởng mình đang ghi ra băng thật, nhưng dữ liệu thực tế được lưu ở nơi khác."
            },
            {
              "label": "HDFS",
              "text": "<b>Hadoop Distributed File System</b>: file system phân tán của các cụm Hadoop, dùng cho big data."
            }
          ]
        },
        {
          "label": "Cách chuyển dữ liệu lên AWS",
          "children": [
            {
              "label": "Chuyển online",
              "text": "Dữ liệu đi <b>qua đường mạng</b> (internet, VPN hoặc Direct Connect). Tốc độ phụ thuộc băng thông. Dịch vụ tương ứng: DataSync."
            },
            {
              "label": "Chuyển offline",
              "text": "Dữ liệu được chép vào <b>thiết bị vật lý</b> rồi gửi thiết bị đó về AWS, không phụ thuộc băng thông mạng. Dịch vụ tương ứng: Snow Family."
            }
          ]
        }
      ]
    },
    {
      "title": "Storage Gateway",
      "items": [
        {
          "label": "Storage Gateway",
          "text": "Dịch vụ làm <b>cầu nối lâu dài</b> giữa ứng dụng on-premises và lưu trữ trên AWS: một gateway đặt tại on-premises nhận dữ liệu qua giao thức quen thuộc (NFS, SMB, iSCSI, VTL), còn dữ liệu thực tế nằm trên AWS.",
          "list": [
            "Ứng dụng on-premises không phải sửa, vì vẫn dùng đúng giao thức cũ.",
            "Có nhiều loại gateway, mỗi loại ứng với một giao thức: File Gateway cho file (NFS/SMB), Volume Gateway cho ổ đĩa (iSCSI), Tape Gateway cho băng từ (VTL)."
          ]
        },
        {
          "label": "File Gateway",
          "text": "Nhóm gateway trình bày lưu trữ trên AWS dưới dạng <b>file share</b>, có cache cục bộ cho dữ liệu hay dùng.",
          "children": [
            {
              "label": "S3 File Gateway",
              "text": "Gateway chia sẻ file qua <b>NFS/SMB</b> và lưu <b>mỗi file thành một object trong S3</b>. Thiết kế cho ứng dụng làm việc với file nhưng muốn lưu dữ liệu trên S3.",
              "list": [
                "Cache cục bộ dữ liệu hay dùng, nên on-premises truy cập phần dữ liệu đó với latency thấp.",
                "Vì file là object S3 thật, object đọc được trực tiếp từ S3 và dùng được S3 Lifecycle.",
                "Khác <b>Mountpoint for S3</b>: Mountpoint chỉ là client chạy trên Linux/EC2 để mount bucket, không phải gateway có cache dùng chung cho máy on-premises, và không hỗ trợ POSIX đầy đủ."
              ]
            },
            {
              "label": "FSx File Gateway",
              "text": "Gateway cho on-premises truy cập <b>FSx for Windows File Server</b> qua SMB, có cache cục bộ. Thiết kế cho văn phòng dùng file share Windows với Active Directory. Hiện nay: không nhận khách hàng mới từ 28/10/2024."
            }
          ]
        },
        {
          "label": "Volume Gateway",
          "text": "Gateway cung cấp <b>ổ đĩa iSCSI</b> (block storage) cho máy chủ on-premises, dữ liệu được lưu hoặc sao lưu trên AWS.",
          "children": [
            {
              "label": "Cached volume",
              "text": "Kiểu Volume Gateway mà <b>dữ liệu chính nằm trên AWS</b>, on-premises chỉ giữ phần hay dùng trong cache. Giảm được dung lượng lưu trữ tại chỗ; đổi lại dữ liệu ít dùng phải tải từ AWS nên chậm hơn."
            },
            {
              "label": "Stored volume",
              "text": "Kiểu Volume Gateway mà <b>toàn bộ dữ liệu nằm on-premises</b>, và được sao lưu bất đồng bộ lên AWS thành EBS snapshot. Cho độ trễ thấp với toàn bộ dữ liệu, dùng AWS làm nơi backup/DR; không giảm được dung lượng tại chỗ."
            },
            {
              "type": "table",
              "label": "So sánh Cached volume và Stored volume",
              "columns": ["Tiêu chí", "Cached volume", "Stored volume"],
              "rows": [
                ["Dữ liệu chính nằm ở", "<b>AWS</b>", "<b>On-premises</b>"],
                ["On-premises giữ", "Chỉ phần hay dùng (cache)", "Toàn bộ dữ liệu"],
                ["Vai trò của AWS", "Nơi lưu chính", "Nơi backup/DR (EBS snapshot, sao lưu bất đồng bộ)"],
                ["Dung lượng tại chỗ", "Giảm được", "Không giảm được"],
                ["Độ trễ", "Thấp với dữ liệu hay dùng; dữ liệu ít dùng phải tải từ AWS nên chậm hơn", "Thấp với toàn bộ dữ liệu"]
              ]
            }
          ]
        },
        {
          "label": "Tape Gateway",
          "text": "Gateway <b>giả lập thư viện băng từ (VTL)</b>, lưu các băng ảo vào S3 và Glacier. Thay được băng từ vật lý mà giữ nguyên phần mềm backup đang dùng. Chỉ dùng cho backup, không phải nơi lưu trữ file hằng ngày."
        },
        {
          "type": "table",
          "label": "So sánh các loại Storage Gateway",
          "columns": ["Loại", "Giao thức", "Dữ liệu nằm ở", "Thiết kế cho"],
          "rows": [
            ["S3 File Gateway", "NFS/SMB", "S3 (mỗi file một object), cache cục bộ", "Ứng dụng dùng file nhưng muốn lưu trên S3"],
            ["FSx File Gateway", "SMB", "FSx for Windows File Server, cache cục bộ", "Văn phòng dùng file share Windows với Active Directory"],
            ["Volume Gateway – Cached", "iSCSI", "AWS; on-premises giữ phần hay dùng", "Giảm dung lượng lưu trữ tại chỗ"],
            ["Volume Gateway – Stored", "iSCSI", "On-premises; sao lưu lên AWS thành EBS snapshot", "Độ trễ thấp với toàn bộ dữ liệu, AWS làm backup/DR"],
            ["Tape Gateway", "VTL", "S3 và Glacier (băng ảo)", "Thay băng từ, giữ nguyên phần mềm backup"]
          ]
        }
      ]
    },
    {
      "title": "DataSync",
      "items": [
        {
          "label": "DataSync",
          "text": "Dịch vụ <b>chuyển và đồng bộ dữ liệu online</b> giữa hệ thống lưu trữ on-premises và các dịch vụ lưu trữ của AWS.",
          "list": [
            "Nguồn là hệ thống file <b>NFS, SMB, HDFS</b>; đích là <b>S3, EFS, FSx</b>.",
            "Chạy theo <b>task</b>, có lập lịch để đồng bộ định kỳ.",
            "Giữ nguyên <b>metadata và quyền file</b>.",
            "Chỉ làm việc chuyển và đồng bộ dữ liệu, không phải nơi để ứng dụng truy cập dữ liệu lâu dài."
          ],
          "children": [
            {
              "label": "DataSync agent",
              "text": "Phần mềm của DataSync cài tại on-premises (dạng máy ảo), có nhiệm vụ đọc dữ liệu từ hệ thống lưu trữ tại chỗ và gửi lên AWS."
            },
            {
              "label": "DataSync qua Direct Connect",
              "text": "Cách cho dữ liệu DataSync đi hoàn toàn trên đường riêng, không qua internet: agent on-premises → <b>private VIF</b> của Direct Connect → <b>Interface VPC Endpoint</b> của DataSync → ghi thẳng vào EFS/FSx/S3 theo scheduled task."
            },
            {
              "type": "table",
              "label": "So sánh DataSync và S3 File Gateway",
              "columns": ["Tiêu chí", "DataSync", "S3 File Gateway"],
              "rows": [
                ["Mục đích", "Di chuyển và đồng bộ dữ liệu", "Cho on-premises đọc ghi lâu dài dữ liệu nằm trên S3"],
                ["Cách dùng", "Chạy task một lần hoặc theo lịch", "File share NFS/SMB luôn sẵn sàng, có cache cục bộ"],
                ["Giới hạn", "Không phục vụ ứng dụng truy cập lâu dài", "Không phải công cụ migrate khối lượng lớn"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Snow Family",
      "items": [
        {
          "label": "Snow Family",
          "text": "Nhóm <b>thiết bị vật lý</b> của AWS (Snowball Edge...) dùng để chở dữ liệu: AWS gửi thiết bị tới, bạn chép dữ liệu vào, gửi trả, và AWS nạp dữ liệu vào S3.",
          "list": [
            "Dùng khi mạng chậm hoặc dữ liệu cỡ hàng chục TB đến PB.",
            "Thiết bị còn có tính năng <b>edge computing</b>: chạy xử lý ngay tại nơi đặt thiết bị.",
            "So với đường mạng cho một lần chuyển cỡ PB: Direct Connect đắt và mất hơn 1 tháng để thiết lập, Site-to-Site VPN có băng thông thấp, nên Snowball có chi phí thấp hơn.",
            "Hiện nay: từ 07/11/2025 Snowball Edge chỉ còn cho khách hàng cũ; AWS gợi ý DataSync cho chuyển online, AWS Data Transfer Terminal cho chuyển vật lý, Outposts cho edge computing."
          ]
        },
        {
          "label": "Snowball Edge",
          "text": "Thiết bị chính của Snow Family, có hai dòng với mục đích khác nhau.",
          "children": [
            {
              "label": "Storage Optimized",
              "text": "Dòng Snowball Edge có <b>dung lượng lưu trữ lớn</b>, dùng để chở dữ liệu cỡ TB đến PB."
            },
            {
              "label": "Compute Optimized",
              "text": "Dòng Snowball Edge có <b>nhiều CPU/GPU</b>, dùng cho edge computing."
            },
            {
              "type": "table",
              "label": "So sánh Storage Optimized và Compute Optimized",
              "columns": ["Tiêu chí", "Storage Optimized", "Compute Optimized"],
              "rows": [
                ["Điểm mạnh", "Dung lượng lớn", "Nhiều CPU/GPU"],
                ["Dùng cho", "Chở dữ liệu cỡ TB–PB", "Edge computing"]
              ]
            }
          ]
        },
        {
          "label": "Đích import của Snowball",
          "text": "Dữ liệu trên Snowball được import vào <b>S3</b>. <b>Snowball không import thẳng vào Glacier/Deep Archive.</b> Muốn dữ liệu nằm ở lớp lưu trữ rẻ thì import vào S3 rồi đặt lifecycle 0 ngày chuyển sang Deep Archive; khi đó chỉ bị tính giá Deep Archive."
        }
      ]
    },
    {
      "title": "Transfer Family",
      "items": [
        {
          "label": "Transfer Family",
          "text": "Dịch vụ <b>server truyền file được quản lý</b>: nhận và gửi file qua SFTP, FTPS, FTP rồi lưu vào <b>S3 hoặc EFS</b>. Bên gửi dùng client truyền file sẵn có, bạn không phải tự vận hành server.",
          "children": [
            {
              "label": "SFTP, FTPS và FTP",
              "text": "Ba giao thức truyền file giữa client và server. <b>FTP</b> là giao thức cũ, không mã hóa. <b>FTPS</b> là FTP chạy trên TLS. <b>SFTP</b> là giao thức truyền file chạy trên SSH."
            },
            {
              "label": "Managed workflows",
              "text": "Chuỗi bước <b>tự chạy ngay sau khi một file upload xong</b>: copy, tag, decrypt, hoặc custom step gọi Lambda. Xử lý theo sự kiện, không cần polling."
            }
          ]
        },
        {
          "label": "Xác thực và phân quyền user",
          "children": [
            {
              "label": "Identity provider",
              "text": "Nơi Transfer Family kiểm tra danh tính user. Có ba lựa chọn: <b>service-managed</b> (user lưu ngay trong dịch vụ), <b>AWS Directory Service</b>, hoặc <b>custom IdP</b> qua Lambda/API Gateway. Custom IdP nối được Cognito, SAML, nên làm được identity federation mà không phải quản lý server."
            },
            {
              "label": "IAM role và logical home directory",
              "text": "Mỗi user SFTP được map tới một <b>IAM role</b> và một <b>logical home directory</b> (thư mục gốc mà user nhìn thấy), nhờ đó user chỉ truy cập đúng bucket/prefix của mình."
            },
            {
              "label": "POSIX UID/GID",
              "text": "Khi backend là EFS, quyền của từng user được xác định bằng <b>POSIX UID/GID</b> (mã user và group kiểu Linux) kết hợp với IAM role."
            }
          ]
        },
        {
          "label": "Endpoint",
          "text": "Địa chỉ mà client kết nối tới server Transfer Family. Loại endpoint quyết định server truy cập được từ đâu và kiểm soát được bằng gì.",
          "children": [
            {
              "label": "Public endpoint",
              "text": "Endpoint truy cập được từ internet, do AWS quản lý. <b>Không gắn được Security Group</b>, nên không giới hạn được theo IP nguồn."
            },
            {
              "label": "VPC endpoint",
              "text": "Endpoint đặt trong VPC của bạn, gắn được <b>Security Group</b>. Gắn subnet ở từ 2 AZ trở lên để có HA.",
              "list": [
                "<b>Internal</b>: chỉ truy cập được từ trong VPC và từ on-premises đã nối với VPC qua Direct Connect/VPN.",
                "<b>Internet-facing</b>: gắn thêm <b>Elastic IP</b> để truy cập được từ internet. Giới hạn IP nguồn bằng Security Group chỉ cho phép các IP tin cậy."
              ]
            },
            {
              "type": "table",
              "label": "So sánh Public endpoint và VPC endpoint",
              "columns": ["Tiêu chí", "Public endpoint", "VPC endpoint"],
              "rows": [
                ["Truy cập từ", "Internet", "Internal: trong VPC, Direct Connect/VPN. Internet-facing: internet qua Elastic IP"],
                ["Security Group", "<b>Không</b> gắn được", "<b>Có</b>"],
                ["Giới hạn theo IP nguồn", "Không", "Có, bằng Security Group"]
              ]
            }
          ]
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
