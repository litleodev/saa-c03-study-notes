// EFS & FSx — Amazon Elastic File System / Amazon FSx. Schema: xem data/README.md
SAA.add("service", {
  "id": "efs-fsx",
  "name": "EFS & FSx",
  "fullName": "Amazon Elastic File System / Amazon FSx",
  "priority": 3,
  "summary": "Hai dịch vụ file storage (lưu trữ dạng file) được quản lý, cho nhiều máy cùng mount và đọc ghi chung một file system qua mạng. EFS là file system NFS tự co giãn cho Linux; FSx cung cấp các file system chuyên dụng: Windows File Server, Lustre, NetApp ONTAP và OpenZFS.",
  "sections": [
    {
      "title": "File storage và giao thức",
      "items": [
        {
          "label": "File storage",
          "text": "Kiểu lưu trữ tổ chức dữ liệu thành <b>file và thư mục</b>, đặt trên một file server và cho <b>nhiều máy cùng truy cập qua mạng</b>. Ứng dụng đọc ghi file như trên ổ đĩa cục bộ.",
          "list": [
            "Khác với <b>block storage</b> (một ổ đĩa thô, thường chỉ gắn vào một máy, ví dụ <a href=\"#ebs\">EBS</a>) và <b>object storage</b> (lưu từng object, truy cập qua API chứ không phải file system, ví dụ <a href=\"#s3\">S3</a>)."
          ]
        },
        {
          "label": "Mount",
          "text": "Thao tác <b>gắn một file system vào một thư mục</b> (hoặc một ký tự ổ đĩa trên Windows) của máy, để máy dùng nó như ổ đĩa của mình. Nhiều máy cùng mount một file system thì cùng nhìn thấy một bộ file."
        },
        {
          "label": "Giao thức truy cập",
          "text": "Giao thức là bộ quy tắc để máy client nói chuyện với hệ thống lưu trữ qua mạng. Mỗi hệ điều hành quen dùng một giao thức khác nhau.",
          "children": [
            {
              "label": "NFS",
              "text": "<b>Network File System</b>: giao thức chia sẻ file qua mạng, phổ biến trên <b>Linux/Unix</b>. Dùng port <b>2049</b>."
            },
            {
              "label": "SMB",
              "text": "<b>Server Message Block</b>: giao thức chia sẻ file qua mạng của <b>Windows</b> (file share). Máy Linux cũng mount được SMB nếu cài SMB client (cifs-utils)."
            },
            {
              "label": "iSCSI",
              "text": "Giao thức truyền <b>block storage qua mạng IP</b>: máy client nhìn thấy một ổ đĩa thô chứ không phải file share."
            },
            {
              "label": "POSIX",
              "text": "Bộ chuẩn của các hệ điều hành kiểu Unix/Linux. Một file system POSIX có phân quyền file theo <b>user/group</b> (UID/GID) và hoạt động như file system Linux thông thường."
            }
          ]
        }
      ]
    },
    {
      "title": "EFS",
      "items": [
        {
          "label": "EFS",
          "text": "<b>Elastic File System</b>: file system dùng chung được quản lý, truy cập bằng giao thức <b>NFS</b>, cho nhiều EC2 trên nhiều AZ cùng mount và đọc ghi đồng thời.",
          "list": [
            "Chỉ dùng cho <b>Linux</b>.",
            "<b>Tự co giãn dung lượng</b> theo lượng dữ liệu, không phải provision trước.",
            "Trả tiền theo <b>dung lượng thực dùng</b>."
          ],
          "children": [
            {
              "label": "Regional",
              "text": "Loại file system <b>lưu dữ liệu trên nhiều AZ</b>, chịu được sự cố một AZ. Là loại tiêu chuẩn, dành cho production."
            },
            {
              "label": "One Zone",
              "text": "Loại file system <b>lưu dữ liệu trong một AZ</b>. Rẻ hơn Regional, nhưng AZ đó gặp sự cố thì không truy cập được và có thể mất dữ liệu. Dành cho dev/test hoặc dữ liệu tạo lại được."
            },
            {
              "type": "table",
              "label": "So sánh Regional và One Zone",
              "columns": ["Tiêu chí", "Regional", "One Zone"],
              "rows": [
                ["Nơi lưu dữ liệu", "Nhiều AZ", "Một AZ"],
                ["Khi một AZ gặp sự cố", "Vẫn truy cập được", "Không truy cập được, có thể mất dữ liệu"],
                ["Chi phí", "Cao hơn", "Rẻ hơn"],
                ["Thiết kế cho", "Production", "Dev/test, dữ liệu tạo lại được"]
              ]
            }
          ]
        },
        {
          "label": "Mount target",
          "text": "Điểm truy cập mạng của EFS trong VPC: một <b>ENI (card mạng ảo) do EFS quản lý</b>, đặt trong subnet và có IP private. EC2 mount file system bằng cách kết nối NFS tới mount target.",
          "list": [
            "Mỗi AZ tối đa <b>1 mount target</b>. Mount target nằm trong subnet, không tạo trên EC2.",
            "Khi mỗi AZ có EC2 đều có mount target và EC2 mount qua mount target <b>cùng AZ</b>: latency thấp nhất, không tốn phí data transfer giữa AZ, và AZ khác hỏng vẫn truy cập được."
          ],
          "children": [
            {
              "label": "Mount từ VPC khác, Region khác và on-premises",
              "text": "Mount target chỉ có IP private, nên máy ở ngoài VPC muốn mount phải có đường mạng riêng tới VPC đó.",
              "list": [
                "EC2 ở VPC hoặc Region khác: mount qua <b>VPC peering</b> (kể cả inter-region) hoặc <b>Transit Gateway</b>.",
                "Máy on-premises: mount qua <b>Direct Connect</b> hoặc <b>VPN</b>."
              ]
            }
          ]
        },
        {
          "label": "Kiểm soát truy cập",
          "text": "EFS có ba lớp kiểm soát, mỗi lớp trả lời một câu hỏi khác nhau: máy nào kết nối được, ai được mount, và mỗi ứng dụng thấy gì.",
          "children": [
            {
              "label": "Security Group của mount target",
              "text": "Security Group gắn vào mount target, quyết định máy nào được kết nối NFS (port <b>2049</b>) tới file system ở tầng mạng."
            },
            {
              "label": "EFS file system policy",
              "text": "<b>Resource policy</b> gắn trên file system, quy định ai được mount, chỉ cho read-only, bắt buộc TLS, hoặc cho account khác truy cập."
            },
            {
              "label": "EFS Access Point",
              "text": "Một <b>điểm vào riêng cho từng ứng dụng</b>: ép mọi kết nối qua access point dùng một user/group POSIX và một thư mục gốc xác định, để mỗi ứng dụng chỉ thấy phần dữ liệu của mình."
            }
          ]
        }
      ]
    },
    {
      "title": "Hiệu năng EFS",
      "items": [
        {
          "label": "Throughput mode",
          "text": "Cài đặt quyết định file system có <b>bao nhiêu throughput</b> (lượng dữ liệu đọc ghi được mỗi giây) và tính phí throughput theo cách nào.",
          "children": [
            {
              "label": "Elastic",
              "text": "Chế độ throughput <b>tự tăng giảm theo tải</b>, trả tiền theo lượng dữ liệu đọc ghi. Phù hợp với tải khó đoán, tăng đột biến. AWS khuyên dùng cho file system mới."
            },
            {
              "label": "Provisioned",
              "text": "Chế độ <b>đặt trước một mức throughput</b>, không phụ thuộc dung lượng đang lưu, và trả tiền cho mức đã đặt. Phù hợp khi biết rõ mức cần và dùng đều."
            },
            {
              "label": "Bursting",
              "text": "Chế độ throughput <b>tăng theo dung lượng đang lưu</b>: file system tích credit lúc tải thấp và dùng credit để burst (tạm chạy vượt mức nền) lúc tải cao. Phù hợp với dung lượng lớn, tải vừa phải. File system ít dữ liệu dễ cạn credit và bị chậm."
            },
            {
              "type": "table",
              "label": "So sánh các throughput mode",
              "columns": ["Chế độ", "Cách hoạt động", "Phù hợp với", "Điểm riêng"],
              "rows": [
                ["Elastic", "Tự tăng giảm theo tải, trả theo lượng dữ liệu đọc ghi.", "Tải khó đoán, tăng đột biến.", "AWS khuyên dùng cho file system mới."],
                ["Provisioned", "Đặt trước mức throughput, không phụ thuộc dung lượng.", "Biết rõ mức cần và dùng đều.", "Trả tiền cho mức đã đặt."],
                ["Bursting", "Throughput tăng theo dung lượng đang lưu, tích credit để burst.", "Dung lượng lớn, tải vừa phải.", "File system ít dữ liệu dễ cạn credit và bị chậm."]
              ]
            }
          ]
        },
        {
          "label": "Performance mode",
          "text": "Cài đặt quyết định file system <b>ưu tiên latency thấp hay ưu tiên tổng lượng I/O</b>. Đây là cài đặt riêng, khác với throughput mode.",
          "children": [
            {
              "label": "General Purpose",
              "text": "Chế độ mặc định, có <b>latency thấp nhất</b> cho mỗi thao tác file. Phù hợp với web server, CMS, home directory, ứng dụng nhạy với độ trễ. AWS khuyên dùng cho hầu hết workload, nhất là khi kết hợp Elastic throughput."
            },
            {
              "label": "Max I/O",
              "text": "Chế độ cho <b>tổng throughput và IOPS cao hơn</b>, chịu được hàng nghìn client truy cập song song, đổi lại latency cao hơn. Phù hợp với big data, media processing, xử lý song song quy mô lớn. Là lựa chọn legacy; không dùng được với One Zone hay Elastic throughput."
            },
            {
              "type": "table",
              "label": "So sánh General Purpose và Max I/O",
              "columns": ["Tiêu chí", "General Purpose", "Max I/O"],
              "rows": [
                ["Latency mỗi thao tác", "Thấp nhất", "Cao hơn"],
                ["Tổng throughput và IOPS", "Thấp hơn Max I/O", "Cao hơn, chịu được hàng nghìn client song song"],
                ["Phù hợp với", "Web server, CMS, home directory, ứng dụng nhạy với độ trễ", "Big data, media processing, xử lý song song quy mô lớn"],
                ["Ghi chú", "Mặc định, AWS khuyên dùng cho hầu hết workload", "Legacy; không dùng được với One Zone hay Elastic throughput"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Lớp lưu trữ và nhân bản EFS",
      "items": [
        {
          "label": "Storage class",
          "text": "Các <b>lớp lưu trữ</b> của EFS, khác nhau về giá lưu và phí đọc, để file ít dùng được lưu rẻ hơn mà vẫn nằm trong cùng một file system.",
          "list": [
            "File ở lớp nào cũng <b>đọc trực tiếp ngay</b> (latency mili giây, không phải restore như Glacier) và vẫn mount chung cho nhiều EC2."
          ],
          "children": [
            {
              "label": "Standard",
              "text": "Lớp dành cho file <b>hay dùng</b>. Giá lưu cao nhất trong ba lớp."
            },
            {
              "label": "Infrequent Access (IA)",
              "text": "Lớp dành cho file <b>ít dùng</b>. Lưu rẻ hơn Standard nhưng tính phí khi đọc."
            },
            {
              "label": "Archive",
              "text": "Lớp dành cho file <b>hiếm khi dùng</b>. Giá lưu rẻ nhất trong ba lớp, nhưng tính phí khi đọc."
            },
            {
              "label": "Lifecycle policy",
              "text": "Quy tắc <b>tự chuyển file sang lớp rẻ hơn</b> dựa trên số ngày file không được truy cập."
            }
          ]
        },
        {
          "label": "Giá EFS so với S3",
          "text": "Lớp S3 thường rẻ hơn lớp EFS tương ứng tính theo mỗi GB.",
          "list": [
            "EFS Standard đắt hơn S3 Standard nhiều lần.",
            "S3 Standard-IA và S3 Intelligent-Tiering ở tầng ít truy cập rẻ hơn EFS IA.",
            "Đổi lại, EFS là file system mount chung được, còn S3 phải truy cập qua S3 API."
          ]
        },
        {
          "label": "EFS Replication",
          "text": "Tính năng <b>tự động nhân bản một file system</b> sang Region khác hoặc AZ khác, dùng cho DR (disaster recovery, khôi phục sau thảm họa). File system đích ở trạng thái <b>read-only</b> cho tới khi failover."
        }
      ]
    },
    {
      "title": "FSx",
      "items": [
        {
          "label": "Amazon FSx",
          "text": "Dịch vụ chạy sẵn các <b>file system chuyên dụng của bên thứ ba</b> dưới dạng được quản lý. Có bốn loại: Windows File Server, Lustre, NetApp ONTAP và OpenZFS; mỗi loại nhắm tới một nhóm ứng dụng và giao thức riêng."
        },
        {
          "label": "FSx for Windows File Server",
          "text": "File server <b>Windows</b> được quản lý, chia sẻ file qua giao thức <b>SMB</b>.",
          "list": [
            "Tích hợp Active Directory, hỗ trợ NTFS, có Multi-AZ.",
            "Client Linux cũng mount được qua SMB (cifs-utils), nên Windows và Linux dùng chung một share mà vẫn giữ NTFS ACL."
          ],
          "children": [
            {
              "label": "Active Directory (AD)",
              "text": "Dịch vụ thư mục của Microsoft, quản lý tập trung user, group và máy tính trong một tổ chức. FSx for Windows dùng AD để xác thực người dùng truy cập file share. Xem <a href=\"#iam\">IAM</a>."
            },
            {
              "label": "NTFS ACL",
              "text": "Danh sách phân quyền trên từng file và thư mục của <b>NTFS</b> (file system của Windows), quy định user hoặc group nào trong AD được đọc, ghi, sửa."
            },
            {
              "label": "Microsoft DFS",
              "text": "<b>Distributed File System</b> của Windows. DFS Namespaces gom nhiều file share thành <b>một namespace</b> (một đường dẫn chung); DFS Replication (DFSR) nhân bản dữ liệu giữa các Windows file server. FSx for Windows hỗ trợ DFS."
            }
          ]
        },
        {
          "label": "FSx for Lustre",
          "text": "File system <b>hiệu năng cao</b> được quản lý, chạy Lustre: một file system song song mã nguồn mở, cho rất nhiều máy cùng đọc ghi với throughput rất cao. Thiết kế cho <b>HPC</b> (High Performance Computing, tính toán hiệu năng cao) và ML.",
          "list": [
            "Client là máy Linux cài Lustre client; file system tuân theo POSIX.",
            "Chỉ chạy trong <b>một AZ</b>, không có mount target Multi-AZ như EFS."
          ],
          "children": [
            {
              "label": "Liên kết với S3",
              "text": "FSx for Lustre tích hợp trực tiếp với S3: khi link file system với một bucket, object trong S3 hiện thành file, và dữ liệu sửa đổi được ghi ngược lại S3. Nhờ vậy <b>hot data</b> (dữ liệu đang cần xử lý) được xử lý song song trên Lustre, còn <b>cold data</b> (dữ liệu ít dùng) nằm rẻ trên S3."
            },
            {
              "label": "Scratch và Persistent",
              "text": "Hai kiểu triển khai của FSx for Lustre, đều nằm trong một AZ. <b>Scratch</b> dành cho lưu trữ tạm và xử lý ngắn hạn, dữ liệu không được nhân bản. <b>Persistent</b> dành cho lưu trữ lâu dài, dữ liệu được nhân bản trong AZ đó."
            }
          ]
        },
        {
          "label": "FSx for NetApp ONTAP",
          "text": "File system <b>NetApp ONTAP</b> được quản lý. Điểm riêng là <b>multi-protocol</b>: NFS, SMB và iSCSI trên cùng một dữ liệu, cho client Windows, Linux và macOS.",
          "list": [
            "Tự động tiering dữ liệu ít dùng sang <b>capacity pool tier</b> giá rẻ.",
            "Có snapshot, SnapMirror (tính năng nhân bản của NetApp), dedup và compression.",
            "Phù hợp khi di chuyển hệ thống NetApp đang có lên AWS.",
            "Nhân bản sang Region khác bằng SnapMirror phải tự cấu hình, nhiều vận hành hơn EFS + AWS Backup copy rule."
          ]
        },
        {
          "label": "FSx for OpenZFS",
          "text": "File system <b>OpenZFS</b> được quản lý, chỉ truy cập qua <b>NFS</b> (v3/v4.x), <b>không có SMB</b>.",
          "list": [
            "Client Linux, Windows, macOS đều truy cập qua NFS.",
            "Latency thấp.",
            "Phù hợp khi di chuyển ZFS server hoặc NFS server đang có lên AWS."
          ]
        },
        {
          "type": "table",
          "label": "So sánh giao thức và client của EFS và các loại FSx",
          "columns": ["Dịch vụ", "Giao thức", "Client"],
          "rows": [
            ["EFS", "NFS", "Linux"],
            ["FSx for Windows File Server", "SMB", "Windows (Linux qua SMB client)"],
            ["FSx for Lustre", "Lustre client (POSIX)", "Linux"],
            ["FSx for NetApp ONTAP", "NFS + SMB + iSCSI", "Windows, Linux, macOS"],
            ["FSx for OpenZFS", "NFS", "Linux, Windows, macOS qua NFS"]
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Nhiều EC2 Linux cần dùng chung file", "a": "<b>EFS</b>."},
    {
      "q": "File upload nằm trên EBS của từng EC2 sau load balancer, user chỉ thấy một phần",
      "a": "storage dùng chung: <b>S3</b> hoặc <b>EFS</b>."
    },
    {
      "q": "EC2 ở nhiều AZ cần EFS latency thấp nhất",
      "a": "<b>mount target ở mỗi AZ</b>, EC2 mount qua mount target cùng AZ. Loại một mount target cho mọi AZ, mount target trên EC2."
    },
    {
      "q": "EC2 ở nhiều region cùng sửa file trên một EFS, ít vận hành",
      "a": "<b>inter-region VPC peering</b> rồi mount trực tiếp. Loại EFS Replication (bản đích read-only, không phải cách để EC2 ở nhiều region cùng sửa chung một dữ liệu), chuyển sang S3."
    },
    {
      "q": "EFS lưu ít dữ liệu nhưng cần throughput cao",
      "a": "<b>Elastic</b> hoặc <b>Provisioned</b> throughput. Đề cũ không có Elastic → Provisioned."
    },
    {
      "q": "Xử lý song song quy mô lớn trên EFS",
      "a": "<b>Max I/O</b>. Cần latency thấp → <b>General Purpose</b>. Đáp án gọi Bursting/Provisioned là performance mode → sai."
    },
    {
      "q": "EFS tải thỉnh thoảng tăng vọt nhưng trung bình thấp, không muốn tự đặt throughput",
      "a": "<b>Bursting</b>. Loại Provisioned. Đáp án dùng IA/One Zone để chỉnh throughput → sai."
    },
    {
      "q": "Giảm chi phí EFS khi phần lớn file ít truy cập",
      "a": "lifecycle sang <b>Infrequent Access</b>."
    },
    {
      "q": "File ít truy cập, hàng trăm EC2 cùng truy cập, cần đọc ngay, rẻ nhất, phải giữ file system",
      "a": "<b>EFS Standard-IA</b>. Loại S3 Standard-IA, EBS, EFS Standard."
    },
    {
      "q": "Như trên nhưng được phép <b>refactor sang S3 API</b>",
      "a": "<b>S3 Intelligent-Tiering</b>. Loại giữ EFS rồi backup/export thêm sang S3 (trả tiền lưu trữ hai lần, không giảm chi phí)."
    },
    {
      "q": "ECS/Fargate cần file system <b>POSIX</b> dùng chung, nhiều AZ, backup cross-Region theo lịch",
      "a": "<b>EFS (Regional)</b> + <b>AWS Backup</b> copy rule sang region khác. Loại FSx for Lustre (chỉ một AZ, không chọn khi đề đòi HA nhiều AZ), Mountpoint for S3, FSx for NetApp ONTAP."
    },
    {
      "q": "Ứng dụng Windows cần file share SMB + Active Directory",
      "a": "<b>FSx for Windows File Server</b>."
    },
    {
      "q": "Chỉ nhắc <b>SMB</b> + ít vận hành, không nhắc Windows hay AD",
      "a": "vẫn <b>FSx for Windows File Server</b>. Loại EC2 tự dựng file share, S3, Volume Gateway."
    },
    {
      "q": "Ứng dụng Windows trên cloud cần shared storage + AD, ít công tích hợp",
      "a": "<b>FSx for Windows File Server</b>. Loại S3 File Gateway."
    },
    {
      "q": "Windows <b>và</b> Linux EC2 dùng chung một share, giữ NTFS ACL + AD",
      "a": "<b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre, Mountpoint for S3."
    },
    {
      "q": "On-premises dùng <b>DFSR</b> / DFS Namespaces giữa các Windows server",
      "a": "<b>FSx for Windows File Server</b>. Loại EFS, FSx for Lustre."
    },
    {
      "q": "HPC / ML training cần throughput rất cao, dữ liệu gốc trên S3",
      "a": "<b>FSx for Lustre</b>."
    },
    {
      "q": "Đề nhắc EDA (thiết kế chip), genomics, financial modeling, “parallel and distributed”, hot/cold data",
      "a": "<b>FSx for Lustre</b> link với S3. Loại Glue, EMR."
    },
    {
      "q": "Windows + Linux (+ Mac), cần <b>cả SMB và NFS</b>, có dữ liệu ít truy cập, ít vận hành",
      "a": "<b>FSx for NetApp ONTAP</b>. Loại EFS, OpenZFS, FSx for Windows."
    }
  ],
  "compare": [
    {"name": "EBS", "diff": "Gắn với 1 instance (trừ io1/io2 Multi-Attach) và 1 AZ."},
    {"name": "S3", "diff": "Object storage truy cập qua API, không phải file system."}
  ]
});
