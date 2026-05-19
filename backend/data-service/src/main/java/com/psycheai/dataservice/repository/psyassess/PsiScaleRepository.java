
package com.psycheai.dataservice.repository.psyassess;

import com.psycheai.dataservice.model.psyassess.PsiScale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PsiScaleRepository extends JpaRepository&lt;PsiScale, Long&gt; {
    
    Optional&lt;PsiScale&gt; findByCode(String code);
    
    List&lt;PsiScale&gt; findByTenantId(String tenantId);
    
    List&lt;PsiScale&gt; findByTenantIdAndStatus(String tenantId, String status);
    
    List&lt;PsiScale&gt; findByTenantIdAndCategory(String tenantId, String category);
    
    Optional&lt;PsiScale&gt; findByTenantIdAndCode(String tenantId, String code);
}
